<template>
	<div class="answer-box">
		<div class="avatar-box">
			<div class="avatar"></div>
		</div>
		<div class="bubble-box">
			<div class="name-box">
				<span class="name">LuoyeAI</span>
			</div>
			<div class="content-box">
				<MdPreview
					previewTheme="cyanosis"
					:codeFoldable="false"
					editorId="preview"
					:modelValue="props.message.content.join('')"
				/>
				<div
					class="loading"
					v-if="props.message.loading"
				>
					<img src="@/assets/loading.gif" />
				</div>
			</div>
		</div>
	</div>
	<div
		class="follow-box"
		v-if="isLatest"
	>
		<div
			class="follow-item"
			v-for="(item, index) in props.followInfo"
			:key="index"
			@click="handleFollow(item)"
		>
			{{ item }}
		</div>
	</div>
</template>

<script setup>
import { MdPreview, MdCatalog } from "md-editor-v3";
import "md-editor-v3/lib/style.css";

const props = defineProps({
	message: {
		type: Object,
		default() {
			return {
				content: [],
				loading: true,
				type: "answer",
			};
		},
	},
	followInfo: {
		type: Array,
		default() {
			return [];
		},
	},
	submitEvent: {
		type: Function,
		default: () => {},
	},
	isLatest: {
		type: Boolean,
		default: false,
	},
	isCancel: {
		type: Boolean,
		default: false,
	},
});
const handleFollow = follow => {
	props.submitEvent(follow);
};
</script>

<style lang="scss" scoped>
.md-editor {
	--md-bk-color: #afe9f9;
	:deep() {
		.md-editor-preview-wrapper {
			padding: 0 !important;
		}
		.md-editor-preview {
			font-size: 20px !important;
		}
		p {
			margin: 0 !important;
		}
	}
}
.follow-box {
	display: inline-flex;
	margin-left: 60px;
	gap: 8px;
	.follow-item {
		max-width: 300px;
		cursor: pointer;
		padding: 6px 10px;
		border-radius: 8px;
		background-color: #eee;
		display: flex;
		justify-content: center;
		align-items: center;
	}
}
.answer-box {
	width: 100%;
	height: 100%;
	padding: 28px 16px 8px;
	display: flex;
	justify-content: flex-start;
	position: relative;
	max-width: 90%;
	.avatar-box {
		padding-right: 42px;
		.avatar {
			position: absolute;
			bottom: 0;
			left: 0;
			width: 42px;
			height: 42px;
			background-color: aquamarine;
			border-radius: 50%;
		}
	}
	.bubble-box {
		height: 100%;
		display: flex;
		flex-direction: column;
		max-width: 90%;
		.name-box {
			.name {
				font-size: 18px;
				line-height: 18px;
				color: #000;
			}
		}
		.content-box {
			padding: 18px 20px;
			border-radius: 8px 8px 8px 0;
			background-color: #afe9f9;
			max-width: 90%;
			.content {
				font-size: 18px;
				font-weight: 600;
				color: #000;
			}
			position: relative;
			&::before {
				content: "";
				width: 25px;
				height: 25px;
				position: absolute;
				bottom: 0;
				mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='3' height='3'%3E%3Cpath d='M0 3h3V0c0 1-2 3-3 3'/%3E%3C/svg%3E");
				mask-size: contain;
				mask-repeat: no-repeat;
				mask-position: center;
				background-color: #afe9f9;
				transform: translateX(-35px);
			}
		}
	}
}
</style>
