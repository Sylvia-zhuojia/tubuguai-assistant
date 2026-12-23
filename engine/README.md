# 兔不乖本地发布引擎

此目录包含公开版 0.5.1 的发布与校验模块，按随附的 [Apache License 2.0](LICENSE) 保留许可。定制版修改了文字、内部标识与调用方式，只打包直连所需模块。未集成外部账号授权、云端文案服务、浏览器侧栏、开发桥及自动更新。

默认 `plugin: "bundled"` 使用当前目录的 lib。支持 B 站、小红书、抖音、视频号、YouTube、X 和 Instagram。网站改版可能影响功能。更新前请保留当前版本并在测试环境核对。

- 自备兼容代码时，将配置中的 plugin 设为 local，pluginDir 填写包含 lib 的可信目录的绝对路径。
- 也可以将 plugin 设为 store，extensionId 填入你已在专用 Chrome 安装的兼容扩展 ID。只会读取你指定的扩展。该模式会加载扩展中的本地代码，请核实来源。
- Threads、知乎、快手及自有站点上传需要对应适配器。使用外部引擎后按需设置 batches、disabled、manual 和 auto。站点统计独立于上传功能。

返回[使用说明](../README.md)。
