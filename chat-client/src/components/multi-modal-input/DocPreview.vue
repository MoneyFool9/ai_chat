<template>
	<div class="container">
		<div
			class="template"
			v-for="(item, index) in docList"
			:key="index"
		>
			<div
				class="word-box box"
				v-if="
					item.type.split('/')[1] ===
					'vnd.openxmlformats-officedocument.wordprocessingml.document'
				"
			>
				<div class="img-box">
					<img
						src="../../assets/word-icon.svg"
						alt=""
					/>
				</div>
				<div class="info-box">
					<div>{{ item.name }}</div>
					<div>{{ (item.size / 1024).toFixed(2) + " KB" }}</div>
				</div>
			</div>
			<div
				class="pdf-box box"
				v-if="item.type.split('/')[1] === 'pdf'"
			>
				<div>
					<img
						src="../../assets/pdf-icon.svg"
						alt=""
					/>
				</div>
				<div class="info-box">
					<div>{{ item.name }}</div>
					<div>{{ (item.size / 1024).toFixed(2) + " KB" }}</div>
				</div>
			</div>
		</div>
	</div>
</template>

<script setup>
const props = defineProps({
	docList: {
		type: Array,
		default() {
			return [];
		},
	},
});
</script>

<style lang="scss" scoped>
.container {
	margin-top: 10px;
	.template {
		display: flex;
		flex-direction: column;
		gap: 10px;
		.info-box {
			div:last-child {
				font-size: 14px;
			}
		}
		.box {
			display: flex;
			background-color: #fff;
			padding: 8px 12px;
			gap: 10px;
			border-radius: 8px;
			margin-bottom: 10px;
		}
	}
}
</style>
