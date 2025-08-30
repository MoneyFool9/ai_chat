<template>
	<div class="container">
		<div class="chat-box">
			<div class="chat-header">
				<div class="left-box">
					<el-icon :size="25"><Close /></el-icon>
				</div>
				<div class="right-box">
					<div class="btn-fun-box">
						<el-icon :size="25"><Operation /></el-icon>
						<el-icon :size="25"><Share /></el-icon>
						<el-icon :size="25"><QuestionFilled /></el-icon>
					</div>
				</div>
			</div>
			<div
				class="chat-body"
				ref="chatBox"
			>
				<div class="message-box">
					<template v-for="(item, index) in messageList">
						<AnswerBubble
							:message="item"
							:key="index"
							v-if="item.type === 'answer'"
						/>
						<AskerBubble
							:message="item"
							:key="index"
							v-if="item.type === 'question'"
						/>
					</template>
				</div>
			</div>
			<div class="chat-input">
				<multi-modal-input
					@sendContent="getContent"
					:submitEvent="sendMessage"
				/>
			</div>
		</div>
	</div>
</template>

<script setup>
import MultiModalInput from "@/components/multi-modal-input/MultiModalInput.vue";
import AskerBubble from "@/components/bubble/AskerBubble.vue";
import AnswerBubble from "@/components/bubble/AnswerBubble.vue";
import { reactive, ref, nextTick, watch, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { getWebsocketUrl } from "@/utils/request.js";

const appId = "02c0ef95"; // 应用ID
let ws = null; // WebSocket实例
let modelDomain = "4.0Ultra"; // 模型域
const message = ref("");
const chatBox = ref(null);
const loading = ref(false);

const messageList = reactive([]);
// 获取输入框内容
const getContent = e => {
	message.value = e.content;
	console.log(e);
	messageList.push(JSON.parse(JSON.stringify(e)));
};

//处理可视区域滚动
watch(messageList, newVal => {
	nextTick(() => {
		chatBox.value.scrollTop = chatBox.value.scrollHeight;
	});
});
// 监听 messageList 的变化
const sendMessage = () => {
	if (!message.value) {
		ElMessage({
			type: "warning",
			message: "请输入内容",
			duration: 2000,
		});
		return;
	}

	messageList.push({
		type: "answer",
		content: [],
		loading: true,
	});
	loading.value = true;

	getWebsocketUrl().then(url => {
		if (ws) ws.close();
		ws = new WebSocket(url);
		ws.onopen = () => {
			webSocketSend(message.value);
		};
		ws.onmessage = e => {
			console.log("websocket收到消息", e.data);
			const response = JSON.parse(e.data).payload.choices.text[0];
			const content = response.content;
			messageList[messageList.length - 1].content.push(content);
			console.log(content);

			//滚动到底部
			nextTick(() => {
				chatBox.value.scrollTop = chatBox.value.scrollHeight;
			});
		};
		ws.onclose = () => {
			console.log(messageList[messageList.length - 1].content.join(""));
			console.log("websocket关闭");
			close();
		};
		ws.onerror = e => {
			console.log("websocket出错", e);
		};
	});

	const close = () => {
		ws.close();
		messageList[messageList.length - 1].loading = false;
		loading.value = false;
	};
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
						content: askContent, // 用户输入的问题
					},
				],
			},
		},
	};
	ws.send(JSON.stringify(params)); // 发送消息
};
</script>

<style lang="scss" scoped>
* {
	margin: 0;
	padding: 0;
	box-sizing: border-box;
}
.container {
	width: 100vw;
	height: 100vh;
	background-color: #ccc;
	.chat-box {
		height: 100vh;
		width: 68vw;
		background-color: #fff;
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		.chat-header {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 10px 20px;
			border-bottom: 1px solid #ccc;
			width: 100%;
			.left-box {
				display: flex;
				justify-content: center;
				align-items: center;
				:deep() {
					.el-icon {
						cursor: pointer;
						padding: 10px;
						box-sizing: content-box;
						border-radius: 8px;
						transition: all 0.3s;
						&:hover {
							background-color: #ccc;
						}
					}
				}
			}
			.right-box {
				.btn-fun-box {
					display: flex;
					align-items: center;
					justify-content: center;
					gap: 20px;
					:deep() {
						.el-icon {
							cursor: pointer;
							padding: 10px;
							border-radius: 8px;
							transition: all 0.3s;
							box-sizing: content-box;
							&:hover {
								background-color: #ccc;
							}
						}
					}
				}
			}
		}
		.chat-body {
			width: 100%;
			overflow-y: auto;
			overflow-x: hidden;
			padding: 20px 10px 0;
			flex: 1;
			.message-box {
				width: 100%;
			}
		}
		.chat-input {
			width: 100%;
		}
	}
}
</style>
