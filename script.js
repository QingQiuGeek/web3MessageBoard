let web3;
let account;
let contract;

// 合约 ABI
const contractABI = [
	{
		inputs: [],
		stateMutability: 'nonpayable',
		type: 'constructor',
	},
	{
		anonymous: false,
		inputs: [
			{
				indexed: true,
				internalType: 'address',
				name: 'sender',
				type: 'address',
			},
			{
				indexed: false,
				internalType: 'string',
				name: 'message',
				type: 'string',
			},
		],
		name: 'NewMessage',
		type: 'event',
	},
	{
		inputs: [
			{
				internalType: 'address',
				name: 'user',
				type: 'address',
			},
			{
				internalType: 'uint256',
				name: 'index',
				type: 'uint256',
			},
		],
		name: 'getMessage',
		outputs: [
			{
				internalType: 'string',
				name: '',
				type: 'string',
			},
		],
		stateMutability: 'view',
		type: 'function',
	},
	{
		inputs: [
			{
				internalType: 'address',
				name: 'user',
				type: 'address',
			},
		],
		name: 'getMessageCount',
		outputs: [
			{
				internalType: 'uint256',
				name: '',
				type: 'uint256',
			},
		],
		stateMutability: 'view',
		type: 'function',
	},
	{
		inputs: [
			{
				internalType: 'string',
				name: '_msg',
				type: 'string',
			},
		],
		name: 'leaveMessage',
		outputs: [],
		stateMutability: 'nonpayable',
		type: 'function',
	},
	{
		inputs: [
			{
				internalType: 'address',
				name: '',
				type: 'address',
			},
			{
				internalType: 'uint256',
				name: '',
				type: 'uint256',
			},
		],
		name: 'messages',
		outputs: [
			{
				internalType: 'string',
				name: '',
				type: 'string',
			},
		],
		stateMutability: 'view',
		type: 'function',
	},
];
// 检测可用钱包
function detectWallets() {
	let walletList = [];
	let listHtml = '';

	/*
            window.ethereum 是 以太坊钱包浏览器插件（如 MetaMask）注入到网页中的一个全局 JavaScript 对象。
            它是 Web3 前端应用（DApp） 与 用户钱包 之间沟通的“桥梁”或“API 接口”。
            */
	// 检测钱包是否安装
	if (typeof window.ethereum !== 'undefined') {
		if (window.ethereum.isMetaMask) {
			walletList.push('🦊 MetaMask');
		}
		if (window.ethereum.isCoinbaseWallet) {
			walletList.push('🟦 Coinbase Wallet');
		}
		if (window.ethereum.isTrust) {
			walletList.push('🛡️ Trust Wallet');
		}
		if (window.ethereum.isImToken) {
			walletList.push('🎯 imToken');
		}
		if (walletList.length === 0) {
			walletList.push('🔗 以太坊兼容钱包');
		}
	}

	if (typeof window.phantom !== 'undefined') {
		listHtml +=
			'<div class="status error">⚠️ 检测到 Phantom 钱包 (Solana)，但此DApp需要以太坊钱包</div>';
	}

	if (walletList.length > 0) {
		listHtml +=
			'<div class="status success">✅ 检测到以太坊钱包: ' +
			walletList.join(', ') +
			'</div>';
	} else {
		listHtml +=
			'<div class="status error">❌ 未检测到以太坊钱包，请安装 MetaMask, Trust Wallet 或其他以太坊钱包</div>';
	}

	document.getElementById('walletList').innerHTML = listHtml;
}

// 连接钱包
async function connectWallet() {
	if (typeof window.ethereum !== 'undefined') {
		try {
			document.getElementById('connectBtn').innerHTML =
				'<span class="loading"></span>连接中...';

			const accounts = await window.ethereum.request({
				method: 'eth_requestAccounts',
			});
			web3 = new Web3(window.ethereum);
			account = accounts[0];

			// 检查网络
			const chainId = await web3.eth.getChainId();
			if (chainId !== 11155111) {
				// Sepolia chainId
				document.getElementById('walletStatus').innerHTML =
					'<span class="status error">请切换到 Sepolia 测试网络！当前链ID: ' +
					chainId +
					'</span>';
				document.getElementById('connectBtn').innerHTML = '连接以太坊钱包';
				return;
			}

			// 获取钱包类型
			let walletType = '以太坊钱包';
			if (window.ethereum.isMetaMask) walletType = 'MetaMask';
			else if (window.ethereum.isCoinbaseWallet) walletType = 'Coinbase Wallet';
			else if (window.ethereum.isTrust) walletType = 'Trust Wallet';
			else if (window.ethereum.isImToken) walletType = 'imToken';

			document.getElementById('walletStatus').innerHTML =
				'<span class="status success">✅ 已连接 ' +
				walletType +
				': ' +
				account.substring(0, 10) +
				'...</span>';
			document.getElementById('connectBtn').innerHTML = '✅ 已连接';
			document.getElementById('connectBtn').disabled = true;

			// 监听账户变化
			window.ethereum.on('accountsChanged', function (accounts) {
				if (accounts.length === 0) {
					location.reload();
				} else {
					account = accounts[0];
					document.getElementById('walletStatus').innerHTML =
						'<span class="status success">✅ 已连接 ' +
						walletType +
						': ' +
						account.substring(0, 10) +
						'...</span>';
				}
			});
		} catch (error) {
			document.getElementById('walletStatus').innerHTML =
				'<span class="status error">❌ 连接失败: ' + error.message + '</span>';
			document.getElementById('connectBtn').innerHTML = '连接以太坊钱包';
		}
	} else {
		let errorMsg = '❌ 未检测到以太坊钱包！';
		if (typeof window.phantom !== 'undefined') {
			errorMsg += '<br>🔴 检测到 Phantom (Solana钱包)，但此DApp需要以太坊钱包';
		}
		errorMsg += '<br>📥 请安装: MetaMask, Trust Wallet, Coinbase Wallet 等';

		document.getElementById('walletStatus').innerHTML =
			'<span class="status error">' + errorMsg + '</span>';
	}
}

// 设置合约
function setContract() {
	const address = document.getElementById('contractAddress').value.trim();
	if (!address) {
		document.getElementById('contractStatus').innerHTML =
			'<span class="status error">请输入合约地址</span>';
		return;
	}

	if (!web3.utils.isAddress(address)) {
		document.getElementById('contractStatus').innerHTML =
			'<span class="status error">请输入有效的合约地址</span>';
		return;
	}

	try {
		contract = new web3.eth.Contract(contractABI, address);
		document.getElementById('contractStatus').innerHTML =
			'<span class="status success">✅ 合约已设置: ' +
			address.substring(0, 10) +
			'...</span>';

		// 启用按钮
		document.getElementById('sendBtn').disabled = false;
		document.getElementById('queryBtn').disabled = false;
	} catch (error) {
		document.getElementById('contractStatus').innerHTML =
			'<span class="status error">❌ 合约设置失败: ' +
			error.message +
			'</span>';
	}
}

// 发送留言
async function leaveMessage() {
	const message = document.getElementById('messageInput').value.trim();
	if (!message) {
		document.getElementById('sendStatus').innerHTML =
			'<span class="status error">请输入留言内容</span>';
		return;
	}

	if (!contract) {
		document.getElementById('sendStatus').innerHTML =
			'<span class="status error">请先设置合约地址</span>';
		return;
	}

	try {
		document.getElementById('sendBtn').innerHTML =
			'<span class="loading"></span>发送中...';
		document.getElementById('sendBtn').disabled = true;

		const tx = await contract.methods.leaveMessage(message).send({
			from: account,
		});

		document.getElementById('sendStatus').innerHTML =
			'<span class="status success">✅ 留言发送成功!<br>交易哈希: <a href="https://sepolia.etherscan.io/tx/' +
			tx.transactionHash +
			'" target="_blank">' +
			tx.transactionHash.substring(0, 20) +
			'...</a></span>';

		document.getElementById('messageInput').value = '';
	} catch (error) {
		document.getElementById('sendStatus').innerHTML =
			'<span class="status error">❌ 发送失败: ' + error.message + '</span>';
	} finally {
		document.getElementById('sendBtn').innerHTML = '发送留言';
		document.getElementById('sendBtn').disabled = false;
	}
}

// 查询留言
async function queryMessages() {
	const address =
		document.getElementById('queryAddress').value.trim() || account;

	if (!address) {
		document.getElementById('queryStatus').innerHTML =
			'<span class="status error">请输入查询地址或先连接钱包</span>';
		return;
	}

	if (!contract) {
		document.getElementById('queryStatus').innerHTML =
			'<span class="status error">请先设置合约地址</span>';
		return;
	}

	try {
		document.getElementById('queryStatus').innerHTML =
			'<span class="status info"><span class="loading"></span>查询中...</span>';

		const count = await contract.methods.getMessageCount(address).call();

		if (count == 0) {
			document.getElementById('queryStatus').innerHTML =
				'<span class="status info">该地址还没有留言</span>';
			document.getElementById('messagesList').style.display = 'none';
			return;
		}

		let messagesHtml = '';
		for (let i = 0; i < count; i++) {
			const message = await contract.methods.getMessage(address, i).call();
			messagesHtml += `
                        <div class="message-item">
                            <div class="message-meta">第 ${i + 1} 条留言 | 地址: ${address.substring(0, 10)}...</div>
                            <div>${message}</div>
                        </div>
                    `;
		}

		document.getElementById('messagesList').innerHTML = messagesHtml;
		document.getElementById('messagesList').style.display = 'block';
		document.getElementById('queryStatus').innerHTML =
			'<span class="status success">✅ 查询成功，共找到 ' +
			count +
			' 条留言</span>';
	} catch (error) {
		document.getElementById('queryStatus').innerHTML =
			'<span class="status error">❌ 查询失败: ' + error.message + '</span>';
	}
}

// 查询我的留言
async function queryMyMessages() {
	if (!account) {
		document.getElementById('queryStatus').innerHTML =
			'<span class="status error">请先连接钱包</span>';
		return;
	}

	document.getElementById('queryAddress').value = account;
	await queryMessages();
}

// 页面加载时检查是否已连接钱包
window.addEventListener('load', async () => {
	if (typeof window.ethereum !== 'undefined') {
		try {
			const accounts = await window.ethereum.request({
				method: 'eth_accounts',
			});
			if (accounts.length > 0) {
				web3 = new Web3(window.ethereum);
				account = accounts[0];

				const chainId = await web3.eth.getChainId();
				if (chainId === 11155111) {
					document.getElementById('walletStatus').innerHTML =
						'<span class="status success">✅ 已连接: ' +
						account.substring(0, 10) +
						'...</span>';
					document.getElementById('connectBtn').innerHTML = '✅ 已连接';
					document.getElementById('connectBtn').disabled = true;
				}
			}
		} catch (error) {
			console.log('检查钱包连接状态失败:', error);
		}
	}
});
