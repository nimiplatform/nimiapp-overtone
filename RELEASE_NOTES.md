## 0.1.13

- The app information now identifies voice conversion that uses a reference recording to reproduce the sound of another voice.

## 0.1.12

- The writing workspace now distinguishes a brief interruption from a change of account when it reconnects.

## 0.1.11

- If a writing request times out, Overtone now prompts you to check the result and charges before trying again. It also explains when a music model needs to choose its own duration.
- Open the model settings for the current music task from the score. Changing a model keeps the piece open.
- Continue editing when optional tools are unavailable. Import messages now distinguish unsupported sheet formats from missing model setup.

## 0.1.9 · Storefront presentation, 0.24 RC carrier & hosted Web alignment

- Upgrades to the verified public `@nimiplatform/app-tools@0.16.0-rc.12` baseline alongside `@nimiplatform/sdk@0.24.0-rc.10` and `@nimiplatform/kit@0.24.0-rc.16` with frozen public npm lockfiles and no local tarball overrides.
- Adds complete bilingual (`zh` / `en`) Nimi App Storefront metadata under `audio-music`: localized display copy, user guides (`NIMI_APP.md` and `NIMI_APP.en.md`), tags, highlights, 16:9 cover artwork, and 5 real-interface gallery screenshots packaged separately in `nimi.overtone-0.1.9-storefront-media.zip` without increasing the `.nimiapp` bundle size.
- Aligns the native Desktop release candidate (`0.1.9`) with the live hosted Web release (`https://overtone.nimi.xyz`, `web-v0.1.9`), sharing the Kit managed Desktop/Web session, disconnect readiness fencing, job observation separated from cancellation, and Web blob download for audio and score exports.
- Android remains an unreleased local test carrier.

## 0.1.8 · Published platform dependencies

Uses public npm SDK 0.21.0, Kit/native 0.19.3, App Tools 0.12.1 and nimi-coding 0.6.5 with frozen registry lockfiles. Local Nimi tarball overrides are removed; Desktop-supervised development and installed Apps use the same published carrier.

# Nimi Overtone 0.1.7

这是尚未发布的源码候选，当前开发组合为 SDK 0.19、Kit／本机原生载体 0.16、App Tools 0.11.4。发行与 Registry 准入独立进行，声明不构成安全认证。

- 增加录音导入、ABC／MIDI 乐谱编辑与条件生成、录音转谱、人声／伴奏分轨，以及参考录音换声和本地伴奏混合。完整编排生成保留实际时长与短版提示。
- 项目切换到受保护 schema 3 文档资产及完整 JSON head 目录，解除 240 KiB JSON 条目对整个项目的限制。项目文档预算为 16 MiB，并在接近上限时提示导出录音后开始新探索。旧开发格式不自动迁移。
- 完成结果在项目保存成功后呈现；失败保留原任务恢复入口，以及当前窗口内尚未提交的录音导入和手工乐谱。保存重试保留并发文字编辑。分轨恢复明确限定为已捕获 Job 的任务。
- 增加确认后的存储清理，重试同样需要确认。清理校验完整项目目录，文档缺失时停止删除，保护当前项目、在途操作、待恢复记录、待保存导入、共享资产和音频导出；支持部分失败后的重试。
- 改善焦点可见性、减少动态效果偏好、波形禁用与标签、快捷键提示以及 Nimi 连接错误页的中英文表达。

仍不支持通用参考音频 remix、续写、多轨混音工作站或 Realm 发布。候选包本地检查与真实旅程、生产安装、公开发行分别验收。

# Nimi Overtone 0.1.6

本次候选版本接入 Nimi App v2 发行信息协议：

- 随安装包提供应用图标、简介、使用说明、版本说明和许可证。
- 携带应用已声明的 App Access、能力需求与存储方式。
- 提供与包内同字节的信息资产，供 Nimi 在安装前展示应用信息。

此文件是当前源码候选的版本说明；正式发布与 Registry 审核是独立步骤。
