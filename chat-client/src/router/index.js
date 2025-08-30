import { createWebHashHistory, createRouter } from "vue-router";

import ChatCoze from "../views/ChatCoze.vue";
import ChatXinHuo from "../views/ChatXinHuo.vue";

const routes = [
	{ path: "/", component: ChatCoze },
	{ path: "/xinhuo", component: ChatXinHuo },
];

const router = createRouter({
	history: createWebHashHistory(),
	routes,
});

export default router;
