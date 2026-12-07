import { createRouter, createWebHistory } from "vue-router";
import { state } from "../composables/useAppState";
import HomeView from "../views/HomeView.vue";
import JourneyView from "../views/JourneyView.vue";
import MeditationView from "../views/MeditationView.vue";
import ProgressView from "../views/ProgressView.vue";
import ProfileView from "../views/ProfileView.vue";
import GuideView from "../views/GuideView.vue";
import AboutView from "../views/AboutView.vue";
import WelcomeView from "../views/WelcomeView.vue";

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
      meta: { title: "Hoje", showNav: true }
    },
    {
      path: "/caminho",
      name: "journey",
      component: JourneyView,
      meta: { title: "O caminho", showNav: true }
    },
    {
      path: "/progresso",
      name: "progress",
      component: ProgressView,
      meta: { title: "Meu progresso", showNav: true }
    },
    {
      path: "/perfil",
      name: "profile",
      component: ProfileView,
      meta: { title: "Perfil", showNav: true }
    },
    {
      path: "/meditacao/:id",
      name: "meditation",
      component: MeditationView,
      meta: { title: "Meditação", showNav: false }
    },
    {
      path: "/guia",
      name: "guide",
      component: GuideView,
      meta: { title: "Como rezar", showNav: false }
    },
    {
      path: "/sobre",
      name: "about",
      component: AboutView,
      meta: { title: "Sobre", showNav: false }
    },
    {
      path: "/boas-vindas",
      name: "welcome",
      component: WelcomeView,
      meta: { title: "Boas-vindas", showNav: false }
    },
    {
      path: "/:pathMatch(.*)*",
      redirect: "/"
    }
  ],
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) {
      return { el: to.hash, top: 96, behavior: "smooth" };
    }
    return { top: 0 };
  }
});

router.beforeEach((to) => {
  if (!state.profile.onboarded && to.name !== "welcome") {
    return { name: "welcome" };
  }
  if (state.profile.onboarded && to.name === "welcome") {
    return { name: "home" };
  }
  return true;
});

router.afterEach((to) => {
  const title = to.meta.title as string | undefined;
  document.title = title ? `${title} · CMV Meditações` : "CMV Meditações";
});

export default router;
