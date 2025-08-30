<template>
	<div class="container">
		<div class="chat-box">
			<div class="chat-header">
				<div class="left-box">
					<el-icon :size="25"><Close /></el-icon>
				</div>
				<div class="right-box">
					<div class="btn-fun-box">
						<el-icon
							:size="25"
							@click="$router.push('/xinhuo')"
							><Operation
						/></el-icon>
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
							:followInfo="followInfo"
							:submitEvent="sendMessage"
							:isLatest="index === messageList.length - 1"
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
					@getFiles="getFiles"
					@handleCancel="handleCancel"
					:submitEvent="sendMessage"
					:cancelEvent="cancelChat"
					:isWorking="isWorking"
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

const messageList = reactive([]);
const fileInfos = ref([]); //上传后返回的文件ID
let conversation_id = ref("");
let chat_id = ref("");
const followInfo = ref([]);
const message = ref("");
const chatBox = ref(null);
const isWorking = ref(false);
const isCancel = ref(false);
const chatEvent = [
	"conversation.chat.created",
	"conversation.chat.in_progress",
	"conversation.message.delta",
	"conversation.message.completed",
	"conversation.chat.completed",
	"done",
];
async function sendMessage(follow) {
	if (follow) {
		message.value = follow;
		messageList.push({
			type: "question",
			content: follow,
		});
	}
	followInfo.value = [];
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
	isWorking.value = true;
	if (!conversation_id.value) {
		const res = await createChat();
		conversation_id.value = res.data.id;
	}
	const url = new URL("/chat", location.href);
	url.searchParams.set("prompt", message.value);
	url.searchParams.set("chat_id", conversation_id.value);
	if (fileInfos.value.length) {
		url.searchParams.set("files", JSON.stringify(fileInfos.value));
	}
	const es = new EventSource(url);
	es.onopen = () => {
		console.log("Connection to server opened.");
	};
	chatEvent.forEach(event => {
		es.addEventListener(event, e => {
			if (isCancel.value) {
				es.close();
				messageList[messageList.length - 1].loading = false;
				isWorking.value = false;
				fileInfos.value.length = 0;
				isCancel.value = false;
				ElMessage({
					type: "success",
					message: "此次对话已中断",
				});
			}
			const data = JSON.parse(e.data);
			if (event === "conversation.chat.created") {
				chat_id.value = data.id;
			}
			if (data.type === "answer") {
				if (event === "conversation.message.completed") return;
				const content = data.content;
				messageList[messageList.length - 1].content.push(content);
			}
			if (data.type === "follow_up") {
				followInfo.value.push(data.content);
			}
			nextTick(() => {
				chatBox.value.scrollTop = chatBox.value.scrollHeight;
			});
			if (event === "done") {
				es.close();
				messageList[messageList.length - 1].loading = false;
				isWorking.value = false;
				fileInfos.value.length = 0;
			}
		});
	});
	es.onclose = () => {
		chatEvent.forEach(event => {
			es.removeEventListener(event);
		});
	};
}
async function cancelChat() {
	return new Promise((resolve, reject) => {
		fetch(
			`/cancel?chat_id=${chat_id.value}&conversation_id=${conversation_id.value}`,
			{
				method: "POST",
			}
		)
			.then(res => res.json())
			.then(data => {
				resolve(data);
			})
			.catch(err => {
				reject(err);
			});
	});
}

function createChat() {
	return new Promise((resolve, reject) => {
		fetch("/create", {
			method: "POST",
		})
			.then(res => res.json())
			.then(data => {
				resolve(data);
			})
			.catch(err => {
				reject(err);
			});
	});
}
const getContent = e => {
	message.value = e.content;
	messageList.push(JSON.parse(JSON.stringify(e)));
};
function getFiles(e) {
	fileInfos.value = e;
	console.log(e);
}
const handleCancel = e => {
	if (e.status === "canceled") isCancel.value = true;
};
onMounted(() => {
	const message = "嘿，你好呀！我超爱聊天，随时等你来分享生活点滴。";
	const follow = [
		"最近有啥好玩的事儿不？",
		"你的兴趣爱好是啥呢？",
		"遇到难题了没，说来听听。",
	];
	const messageArray = message.split("");
	messageList.push({
		type: "answer",
		content: [],
	});

	let index = 0;
	const interval = setInterval(() => {
		if (index < messageArray.length) {
			messageList[0].content.push(messageArray[index]);
			index++;
		} else {
			followInfo.value = follow;
			clearInterval(interval);
		}
	}, 50); // 每100毫秒输出一个字符
});
</script>

<style lang="scss" scoped>
* {
	margin: 0;
	padding: 0;
	box-sizing: border-box;
}
.follow-box {
	.follow-item {
		margin-left: 60px;
		padding: 10px;
		border-radius: 8px;
		background-color: #ccc;
	}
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
