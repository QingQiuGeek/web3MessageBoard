MetaMask 出于安全考虑，禁止在 file:// 协议（直接双击打开 HTML 文件）下注入 window.ethereum，所有这样情况下是检测不到钱包的，window.ethereum 是 undefined。

✅ 正确做法：必须通过 本地服务器 访问。

方法： VS Code 安装 "Live Server" 插件 -> 右键 HTML 文件 -> 选择 "Open with Live Server"。地址栏会变成 http://127.0.0.1:5500/...

![](https://github.com/QingQiuGeek/web3MessageBoard/raw/main/img/image-2.png)

![](/img/image.png)

![](/img/image-1.png)

![](/img/image-2.png)

获取合约的ABI信息：

![](/img/image-3.png)
