<template>
	<router-view></router-view>
</template>

<script setup></script>

<style lang="scss">
/* 自定义滚动条样式 */
// ::-webkit-scrollbar {
// 	width: 8px; /* 滚动条宽度 */
// 	height: 8px; /* 滚动条高度 */
// }

::-webkit-scrollbar-thumb {
	background-color: #007bff; /* 滚动条颜色 */
	border-radius: 4px; /* 滚动条圆角 */
}

::-webkit-scrollbar-track {
	background-color: #f1f1f1; /* 滚动条轨道颜色 */
	border-radius: 4px; /* 滚动条轨道圆角 */
}
</style>
