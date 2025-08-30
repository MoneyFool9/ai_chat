<template>
	<div class="asker-box">
		<div class="bubble-box">
			<div class="name-box">
				<span class="name">You</span>
			</div>
			<div class="content-box">
				<span class="content">{{ props.message.content }}</span>
				<DocPreview
					:docList="docList"
					v-if="docList?.length"
				/>
				<ImagePreview
					:srcList="srcList"
					v-if="srcList?.length"
				/>
			</div>
		</div>
	</div>
</template>

<script setup>
import DocPreview from "@/components/multi-modal-input/DocPreview.vue";
import ImagePreview from "@/components/multi-modal-input/ImagePreview.vue";
import { computed, ref } from "vue";
const props = defineProps({
	message: {
		type: Object,
		default() {
			return {
				content: "",
				type: "question",
				files: [],
			};
		},
	},
});
const srcList = computed(() => {
	let list = [];
	props.message.files?.length &&
		props.message.files.forEach(item => {
			item.type.split("/")[0] === "image" && list.push(item.preview);
		});
	return list;
});
const docList = computed(() => {
	let list = [];
	props.message.files?.length &&
		props.message.files.forEach(item => {
			let temp = {};
			temp.name = item.name;
			temp.type = item.type;
			temp.size = item.size;
			item.type.split("/")[0] != "image" && list.push(temp);
		});
	return list;
});
</script>

<style lang="scss" scoped>
.asker-box {
	width: 100%;
	padding: 28px 16px 8px;
	display: flex;
	justify-content: flex-end;
	gap: 20px;
	.bubble-box {
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: flex-end;

		.name-box {
			.name {
				font-size: 18px;
				line-height: 18px;
				color: #000;
			}
		}
		.content-box {
			padding: 18px 20px;
			border-radius: 8px;
			background-color: rgb(239, 226, 252);
			max-width: 80%;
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
				right: 0;
				mask-image: url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='3' height='3'%3E%3Cpath d='M0 3h3V0c0 1-2 3-3 3'/%3E%3C/svg%3E");
				mask-size: contain;
				mask-repeat: no-repeat;
				mask-position: center;
				background-color: rgb(239, 226, 252);
				transform: translateX(15px) rotate(90deg);
			}
		}
	}
}
</style>
