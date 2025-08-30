<!-- MultiModalInput.vue -->
<template>
	<div class="multimodal-input">
		<!-- 文件预览区域 -->
		<div
			v-if="files.length > 0"
			class="preview-area"
		>
			<div
				v-for="(file, index) in files"
				:key="index"
				class="file-item"
			>
				<!-- 图片预览 -->
				<template v-if="file.type.startsWith('image/')">
					<div class="image-preview">
						<img :src="file.preview" />
						<div
							class="progress-overlay"
							v-if="file.uploading"
						>
							<el-progress
								type="circle"
								:percentage="file.progress"
								:width="50"
								:status="file.uploadStatus"
							/>
						</div>
						<el-button
							class="delete-btn"
							circle
							icon="Delete"
							@click="removeFile(index)"
							:disabled="file.uploading"
						/>
					</div>
				</template>
				<!-- 其他文件类型 -->
				<template v-else>
					<div class="file-preview">
						<el-icon><Document /></el-icon>
						<span class="filename">{{ file.file.name }}</span>
						<el-progress
							v-if="file.uploading"
							:percentage="file.progress"
							:status="file.uploadStatus"
						/>
						<el-button
							circle
							icon="Delete"
							@click="removeFile(index)"
							:disabled="file.uploading"
						/>
					</div>
				</template>
			</div>
		</div>

		<!-- 输入区域 -->
		<div class="input-area">
			<el-input
				v-model="content"
				type="textarea"
				:rows="6"
				placeholder="输入消息..."
				resize="none"
				:input-style="{
					background: '#eee',
					borderRadius: '15px',
					padding: '15px 20px',
					fontSize: '20px',
				}"
				@keyup="keySend"
			/>

			<!-- 文件上传 -->
			<div class="file-uploader">
				<input
					ref="fileInput"
					type="file"
					multiple
					accept="image/*,.pdf,.doc,.docx,.txt"
					@change="handleFileSelect"
					class="hidden"
				/>

				<el-button
					circle
					size="large"
					icon="Paperclip"
					@click="triggerFileInput"
					:disabled="uploading"
				/>
			</div>

			<!-- 发送按钮 -->
			<div class="sendBtn">
				<el-button
					circle
					type="primary"
					:icon="isWorking ? IconCancel : Promotion"
					size="large"
					@click="handleSubmit"
					:disabled="!canSubmit && !isWorking"
				/>
			</div>
		</div>
	</div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, reactive } from "vue";
import { ElMessage } from "element-plus";
import IconCancel from "@/components/icons/IconCancel.vue";
import { Promotion } from "@element-plus/icons-vue";

// 状态定义
const content = ref(""); // 双向绑定的输入内容
const files = ref([]); // 文件数组
const fileInput = ref(null); // 文件输入框实例
const uploading = ref(false); // 上传状态
const fileInfos = [];

const message = {
	type: "question",
	content: "",
};
const emit = defineEmits(); // 定义事件
const props = defineProps({
	submitEvent: {
		type: Function,
		default: () => {},
	},
	cancelEvent: {
		type: Function,
		default: () => {},
	},
	isWorking: {
		type: Boolean,
		default: false,
	},
});

// 计算属性
const canSubmit = computed(() => {
	return content.value.trim() || files.value.some(f => !f.uploading); // 判断是否可以提交
});

// 文件选择处理
const handleFileSelect = async event => {
	const selectedFiles = Array.from(event.target.files);

	// 验证文件
	for (const file of selectedFiles) {
		if (file.size > 10 * 1024 * 1024) {
			// 10MB限制
			ElMessage.error(`文件 ${file.name} 超过10MB限制`);
			continue;
		}

		const fileObj = {
			file, // 文件对象
			preview: file.type.startsWith("image/") // 如果文件类型是图片，则生成预览URL，否则为null
				? URL.createObjectURL(file)
				: null,
			type: file.type, // 文件类型
			uploading: true, // 上传状态，初始值为true，表示正在上传
			progress: 0, // 上传进度，初始值为0
			uploadStatus: "primary", // 上传状态，初始值为"primary"
		};

		files.value.push(fileObj);
		await uploadFile(fileObj);
	}

	event.target.value = ""; // 重置input
};

// 文件上传进度监听处理
const uploadFile = async fileObj => {
	uploading.value = true;

	const formData = new FormData();
	formData.append("file", fileObj.file);

	const response = await fetch("/file", {
		method: "POST",
		body: formData,
	});

	if (!response.ok) {
		fileObj.uploadStatus = "exception";
		uploading.value = false;
		ElMessage.error(`文件 ${fileObj.file.name} 上传失败`);
		return;
	}
	const clonedResponse = response.clone();

	const reader = response.body.getReader();
	const contentLength = +response.headers.get("Content-Length");
	let receivedLength = 0;
	const { data } = await clonedResponse.json();

	fileInfos.push(data.id);

	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		receivedLength += value.length;
		fileObj.progress = Math.round((receivedLength / contentLength) * 100);
	}

	fileObj.uploading = false;
	fileObj.uploadStatus = "success";
	uploading.value = false;
	ElMessage.success(`文件 ${fileObj.file.name} 上传成功`);
};

// 删除文件
const removeFile = index => {
	const file = files.value[index];
	if (file.preview) {
		URL.revokeObjectURL(file.preview);
	}
	files.value.splice(index, 1);
};

// 触发文件选择
const triggerFileInput = () => {
	fileInput.value.click();
};

// 提交表单
const readFileAsDataURL = file => {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = e => resolve(e.target.result);
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});
};

const handleSubmit = async () => {
	if (!canSubmit.value && !props.isWorking) return;
	console.log(props.isWorking);
	if (props.isWorking) {
		await handleCancel();
		return;
	}
	message.content = content.value;
	const filePromises = files.value.map(async f => {
		let newFileObj = {
			name: f.file.name,
			type: f.type,
			size: f.file.size,
		};
		try {
			const preview = await readFileAsDataURL(f.file);
			newFileObj.preview = preview;
			return newFileObj;
		} catch (error) {
			console.error("文件读取失败", error);
			return newFileObj;
		}
	});
	message.files = await Promise.all(filePromises);
	emit("sendContent", message); // 自定义事件传递数据
	emit("getFiles", fileInfos);
	props.submitEvent();
	// 清理数据
	content.value = "";
	files.value.forEach(file => {
		if (file.preview) {
			URL.revokeObjectURL(file.preview);
		}
	});
	files.value = [];
};

// 键盘事件处理
const keySend = event => {
	if (!(event.shiftKey && event.key === "Enter")) {
		return;
	}
	handleSubmit();
};
const handleCancel = async () => {
	if (!props.isWorking) return;
	const res = await props.cancelEvent();
	emit("handleCancel", res.data);
};

onMounted(() => {});

// 组件卸载时清理工作
onBeforeUnmount(() => {
	files.value.forEach(file => {
		if (file.preview) {
			URL.revokeObjectURL(file.preview);
		}
	});
});
</script>

<style scoped>
.multimodal-input {
	width: 100%;
	margin: 0 auto;
	padding: 20px;
}

.preview-area {
	display: flex;
	flex-wrap: wrap;
	gap: 16px;
	margin-bottom: 16px;
	padding: 16px;
	background-color: #f5f7fa;
	border-radius: 8px;
}

.file-item {
	position: relative;
}

.image-preview {
	position: relative;
	width: 120px;
	height: 120px;
}

.image-preview img {
	width: 100%;
	height: 100%;
	object-fit: cover;
	border-radius: 8px;
}

.progress-overlay {
	position: absolute;
	top: 0;
	left: 0;
	right: 0;
	bottom: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	background-color: rgba(255, 255, 255, 0.8);
	border-radius: 8px;
}

.file-preview {
	display: flex;
	align-items: center;
	padding: 12px;
	background-color: white;
	border-radius: 8px;
	box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.filename {
	margin: 0 12px;
	max-width: 200px;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.delete-btn {
	position: absolute;
	top: -8px;
	right: -8px;
}

.input-area {
	position: relative;
	:deep() {
		.el-textarea__inner:focus {
			border: none;
			box-shadow: none;
		}
		.el-textarea__inner:hover {
			box-shadow: none;
			border: none;
		}
	}
}
.file-uploader {
	position: absolute;
	bottom: 10px;
	left: 10px;
}
.sendBtn {
	position: absolute;
	bottom: 10px;
	right: 10px;
}
.hidden {
	display: none;
}
</style>
