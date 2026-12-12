# Third-party notices / 第三者ライブラリ

MV Clip Studio Web v1.0.5の独自コード・ドキュメントは[MIT](LICENSE.md)、Copyright (c) 2026 cityedgeです。このライセンスは同梱された第三者コードの条件を置き換えません。

Original MV Clip Studio Web code and documentation are MIT licensed. Bundled dependencies retain their own licenses. Preserve these notices and the bundled license texts when redistributing.

| Component | Bundled version | License / details |
| --- | --- | --- |
| Browser Media IO | 0.8.1 | Original wrapper: MIT; [upstream notices](vendor/THIRD_PARTY_NOTICES.md) |
| CPU Video 2× | 0.3.0 | MIT; [license](vendor/cpu-video-2x/LICENSE.md) |
| Mediabunny | 1.64.0 | MPL-2.0; [license](vendor/licenses/Mediabunny-MPL-2.0.txt) |
| @mediabunny/aac-encoder | 1.64.0 | MPL-2.0; [license](vendor/licenses/AAC-encoder-MPL-2.0.txt) |
| FFmpeg AAC encoder within WASM | See source bundle | LGPL-2.1; [license](vendor/licenses/FFmpeg-LGPL-2.1.txt) |
| @breezystack/lamejs, modified | 1.2.7 | LGPL-3.0; [license](vendor/licenses/LGPL-3.0.txt), [GPL text](vendor/licenses/GPL-3.0.txt) |

The classic Browser Media IO bundle includes MP3 encoder code even though this app does not export MP3. CPU Video 2× files are shipped with their original notices. See [vendor provenance](vendor/README.md) and [source/rebuild information](vendor/SOURCES.md) for the full details and upstream references.

## Corresponding source / 対応ソース

The release set includes **browser-media-io-sources-0.8.1.zip** alongside the application ZIP. It contains the Browser Media IO source and third-party source/license material described in `vendor/SOURCES.md`. Keep this companion archive available at the same distribution location when publishing this release. The application ZIP contains the app's JavaScript source and the CPU Video 2× JavaScript implementation.

公開時はアプリZIPと同じ配布場所に上記対応ソースZIPも置いてください。通常の利用者はソースZIPを展開する必要はありません。ファイル名とチェックサムは同じ配布セットの`SHA256SUMS.txt`で確認できます。

These notices describe the bundled software; they do not grant rights to third-party video, images or music supplied by users.
