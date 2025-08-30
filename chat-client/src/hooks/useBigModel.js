import { getWebsocketUrl } from "../utils/request";

export default function useBigModel(total_res) {
	const appId = "02c0ef95"; // 应用ID
	let ws = null; // WebSocket实例
	let modelDomain = "4.0Ultra"; // 模型域

	// 连接WebSocket
	const connectWebsocket = askContent => {
		if (ws) {
			ws.close(); // 如果已有连接，先关闭
		}
		return getWebsocketUrl().then(url => {
			ws = new WebSocket(url); // 创建新的WebSocket连接
			ws.onopen = () => {
				webSocketSend(askContent); // 连接打开后发送消息
			};
			ws.onmessage = e => {
				result(e.data); // 接收到消息时处理结果
			};
			ws.onclose = () => {
				console.log("websocket关闭"); // 连接关闭时的处理
			};
			ws.onerror = e => {
				console.log("websocket出错", e); // 连接出错时的处理
			};
		});
	};

	// 发送消息到WebSocket
	const webSocketSend = askContent => {
		var params = {
			header: {
				app_id: appId,
				uid: "fd3f47e4-d", // 用户ID
			},
			parameter: {
				chat: {
					domain: modelDomain,
					temperature: 0.5,
					max_tokens: 1024,
				},
			},
			payload: {
				message: {
					text: [
						{
							role: "user",
							content: "中国第一个皇帝是谁？", // 示例问题
						},
						{
							role: "assistant",
							content: "秦始皇", // 示例回答
						},
						{
							role: "user",
							content: "秦始皇修的长城吗", // 示例问题
						},
						{
							role: "assistant",
							content: "是的", // 示例回答
						},
						{
							role: "user",
							content: askContent, // 用户输入的问题
						},
					],
				},
			},
		};
		ws.send(JSON.stringify(params)); // 发送消息
	};

	// 处理WebSocket返回的结果
	const result = resultData => {
		let jsonData = JSON.parse(resultData); // 解析JSON数据
		total_res += jsonData.payload.choices.text[0].content; // 累积回答结果

		if (jsonData.header.code !== 0) {
			alert(
				`提问失败: ${jsonData.header.code}:${jsonData.header.message}`
			); // 提示错误信息
			console.error(`${jsonData.header.code}:${jsonData.header.message}`);
			return;
		}
		if (jsonData.header.code === 0 && jsonData.header.status === 2) {
			ws.close(); // 如果状态为2，关闭连接
		}
		console.log(total_res);
	};

	return {
		connectWebsocket, // 返回连接WebSocket的方法
	};
}
