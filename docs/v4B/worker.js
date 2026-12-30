// Module worker. A standalone file supplies the exact same assets as the static site.
const wheel = 'cadquery_ocp_novtk_ocp_wasm-8.0.1.1.post202612122255-cp314-cp314-pyemscripten_2026_0_wasm32.whl';
const exports4 = ['Case10.step','Reference10.step','Print10.stl','selected.json','checks.json'];
let py, dispatch, clean, cadReady = false, base, embedded;
const progress = text => postMessage({progress:text});

function unpack(name) {
    const encoded = embedded[name];
    if (!encoded) throw Error('同梱ファイルがありません　'+name);
    if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded);
    const binary = atob(encoded);
    const data = new Uint8Array(binary.length);
    for(let i=0;i<data.length;i++) data[i]=binary.charCodeAt(i);
    return data;
}
async function loadModule(name) {
    if (!embedded) return import(base+name);
    return import('data:text/javascript;base64,'+embedded[name]);
}
async function bytes(name) {
    const r=await fetch(base+name);
    if (!r.ok) throw Error(name+' の読込に失敗しました');
    return new Uint8Array(await r.arrayBuffer());
}
async function boot(bundle) {
    embedded=bundle;
    if (embedded) {
        // The wheel loader requires a URL ending in .whl. Resolve all worker
        // requests in memory without delegating to the network, even on errors.
        base='https://phase4a.invalid/';
        self.fetch=async resource=>{
            const url=resource.url || String(resource);
            if(!url.startsWith(base)) throw Error('外部のファイルは使用できません');
            const name=url.slice(base.length);
            const mime=name.endsWith('.wasm')?'application/wasm':'application/octet-stream';
            return new Response(unpack(name),{headers:{'Content-Type':mime}});
        };
    } else base=new URL('.',self.location.href).href;
    const [{loadPyodide},asm,app,bridge]=await Promise.all([
        loadModule('pyodide.mjs'),loadModule('pyodide.asm.mjs'),bytes('generator.pyz'),bytes('bridge.py')
    ]);
    py=await loadPyodide({indexURL:base,packageBaseUrl:base,createPyodideModule:asm.default,
        stdout:line=>{if(/^(予備評価|詳細評価|方向差)/.test(line))progress(line)}});
    py.FS.writeFile('/generator.pyz',app);
    py.runPython(new TextDecoder().decode(bridge));
    dispatch=py.globals.get('dispatch');
    clean=py.globals.get('clear_output');
    if(embedded) for(const name of Object.keys(embedded)) if(name!==wheel) delete embedded[name];
}
// The queue serializes imports and subsequent previews in the same interpreter.
async function loadCAD(reason){
    if(cadReady)return;
    postMessage({cad:'loading',reason});
    try {
        await py.loadPackage(base+wheel);
        py.runPython('from trackball import cad3e, rim_blend, claw_review');
        if(embedded)delete embedded[wheel];
        cadReady=true;
        postMessage({cad:'ready'});
    } catch(error) {
        // Start a fresh interpreter on retry if a dynamic import failed midway.
        throw new Error('CAD initialization failed',{cause:error});
    }
}
async function handle({id,action,raw,bundle}) {
    if(action==='boot'){
        await boot(bundle);
        postMessage({id,result:true});
        return;
    }
    if(action==='case')await loadCAD(action);
    if(action==='optimize'){
        const spec=JSON.parse(raw);
        if(spec.allow_comparison&&spec.housing?.locked_centres_deg)await loadCAD('preview');
    }
    if(action==='case')progress('ケースを生成し、STEPと組立経路を検査しています');
    try {
        let reply=JSON.parse(dispatch(action,raw));
        if(action==='preview' && reply.result?.fit?.requires_cad){
            await loadCAD(action);
            reply=JSON.parse(dispatch(action,raw));
            if(reply.result?.fit?.requires_cad)throw Error('CAD recheck unavailable');
        }
        const transfer=[];
        if(action==='case'&&!reply.error){
            reply.files={};
            for(const name of exports4){
                const data=py.FS.readFile('/result/'+name);
                reply.files[name]=data.buffer;
                transfer.push(data.buffer);
            }
        }
        postMessage({id,...reply},transfer);
        // Show the results immediately. A rotation requested during warm-up waits
        // in the same queue, so no preview sees a half-loaded OCP module.
        if(action==='optimize' && reply.result?.results?.length)await loadCAD(action);
    } finally {
        if(action!=='preview')clean();
    }
}
let queue=Promise.resolve();
self.onmessage=({data})=>{
    queue=queue.then(()=>handle(data)).catch(error=>{
        console.error(error.cause??error);
        postMessage({fatal:true,action:data.action,message:String(error).slice(0,300)});
    });
};
