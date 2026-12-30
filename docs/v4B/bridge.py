"""Runs inside Pyodide. Never evaluate user input as Python."""
import gc
import json
import sys
from pathlib import Path
from shutil import rmtree

sys.path.insert(0, '/generator.pyz')
from trackball.app3e import SELECTION, normalize, preflight, preview, run

output = Path('/result')


def clear_output():
    if output.exists():
        rmtree(output)
    gc.collect()


def dispatch(action, raw):
    try:
        data = json.loads(raw)
        if not isinstance(data, dict) or 'optimization' in data:
            raise ValueError('設定か採用案を指定してください')
        if action == 'preview':
            result = preview(data)
        else:
            if action not in ('optimize', 'case'):
                raise ValueError('操作を確認してください')
            seconds = data.get('seconds', 22)
            if type(seconds) is not int or seconds not in (6, 22, 45):
                raise ValueError('探索量を確認してください')
            request = dict(format=SELECTION, spec=normalize(data), seconds=seconds,
                           claw_deg=data.get('claw_deg'), centres_deg=data.get('centres_deg'),
                           allow_comparison=data.get('allow_comparison') is True)
            if action == 'optimize':
                issues = preflight(request['spec'])
                if issues:
                    raise ValueError(issues[0]['text'])
            result = run(request, action, output, seconds)
        return json.dumps(dict(result=result), ensure_ascii=False, allow_nan=False)
    except (ValueError, TypeError, KeyError, RecursionError, ArithmeticError,
            AttributeError, OSError, RuntimeError) as exc:
        return json.dumps(dict(error=str(exc)[:500]), ensure_ascii=False)
