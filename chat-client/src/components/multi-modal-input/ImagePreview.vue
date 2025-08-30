<template>
	<div class="container">
		<div
			class="img-box"
			:class="{ single: srcList?.length === 1 }"
		>
			<div
				class="img-item"
				v-for="(item, index) in srcList"
			>
				<el-image
					fit="cover"
					:src="item"
					:preview-src-list="srcList"
					:initial-index="index"
				/>
			</div>
		</div>
	</div>
</template>

<script setup>
const props = defineProps({
	srcList: {
		type: Array,
		required: true,
		default() {
			return [];
		},
	},
});
</script>

<style lang="scss" scoped>
.container {
	width: 200px;
	padding: 8px;
	.img-box {
		&.single {
			grid-template-columns: 1fr;
		}
		width: 100%;
		height: 100%;
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 10px;
		.img-item {
			border-radius: 8px;
			overflow: hidden;
			.el-image {
				width: 100%;
			}
		}
	}
}
</style>
