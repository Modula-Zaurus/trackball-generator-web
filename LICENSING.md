# Trackball Generator のライセンス

## ジェネレーター本体

本ライセンスを同梱した版の自作プログラムに [Mozilla Public License 2.0](LICENSE)（SPDX 識別子 `MPL-2.0`）を適用します。対象は `trackball/` と `distribution/` の計算・CAD・GUI・配布用コード、同梱の初期設定例、および本プロジェクトの自作テスト・補助プログラムです。下記の資料や第三者の著作物はそれぞれの条件に従います。

> This Source Code Form is subject to the terms of the Mozilla Public
> License, v. 2.0. If a copy of the MPL was not distributed with this
> file, You can obtain one at https://mozilla.org/MPL/2.0/.

個人・法人とも、商用を含めて利用・改変できます。本体や改変版を外部に配布する場合は、MPL 対象ファイルの変更を含むソースを同ライセンスで受取人が入手できるようにし、入手方法を知らせてください。著作権・ライセンス等の表示を保持してください。詳しくは同梱の原文をご確認ください。

## 生成した設計データと製品

本プロジェクトが権利を持つ範囲で、生成した STEP・STL・設定 JSON とそれらの加工物は、個人・法人を問わず、無償で自由に利用・改変・再配布・販売できます。製造や他の製品への組み込み、製品の販売も自由です。事前許可、連絡、クレジット表記、設計データの公開は不要です。第三者の部品や持ち込んだデータに関する権利は別途ご確認ください。

作品を公開・販売される際に、使ってみた感想や写真をお知らせいただけると嬉しいです。ご連絡は任意です。

## 設計理論と第三者ライブラリ

- 同梱の `Theory.html` の独自の解説・図表は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.ja) です。再利用時は「[Trackball Generator 設計理論](https://modula-zaurus.github.io/trackball-generator-theory/)（Modula-Zaurus）／ CC BY 4.0」などの出典、ライセンスへのリンク、変更がある場合はその旨を表示してください。
- Pyodide、CPython、OCP、Open CASCADE Technology などには各提供元の条件が適用されます。ブラウザ版は画面下の「使用ライブラリとライセンス」、デスクトップ版は同梱の `Licenses/` と各パッケージの表示をご確認ください。第三者のライセンスによる権利は制限しません。
