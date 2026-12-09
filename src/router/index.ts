import { createRouter, createWebHistory } from "vue-router";
import { state } from "../composables/useAppState";
import { translate } from "../composables/useI18n";
import HomeView from "../views/HomeView.vue";
import JourneyView from "../views/JourneyView.vue";
import MeditationView from "../views/MeditationView.vue";
import ProgressView from "../views/ProgressView.vue";
import ProfileView from "../views/ProfileView.vue";
import GuideView from "../views/GuideView.vue";
import AboutView from "../views/AboutView.vue";
import WelcomeView from "../views/WelcomeView.vue";
import NotebookView from "../views/NotebookView.vue";

function translateRouteTitle(key: string): string {
  return translate(key);
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
      meta: { titleKey: "page.today", showNav: true }
    },
    {
      path: "/caminho",
      name: "journey",
      component: JourneyView,
      meta: { titleKey: "page.path", showNav: true }
    },
    {
      path: "/progresso",
      name: "progress",
      component: ProgressView,
      meta: { titleKey: "page.progress", showNav: true }
    },
    {
      path: "/perfil",
      name: "profile",
      component: ProfileView,
      meta: { titleKey: "page.profile", showNav: true }
    },
    {
      path: "/meditacao/:id",
      name: "meditation",
      component: MeditationView,
      meta: { titleKey: "page.path", showNav: false }
    },
    {
      path: "/guia",
      name: "guide",
      component: GuideView,
      meta: { titleKey: "page.guide", showNav: false }
    },
    {
      path: "/caderno",
      name: "notebook",
      component: NotebookView,
      meta: { titleKey: "page.notebook", showNav: false }
    },
    {
      path: "/sobre",
      name: "about",
      component: AboutView,
      meta: { titleKey: "page.about", showNav: false }
    },
    {
      path: "/boas-vindas",
      name: "welcome",
      component: WelcomeView,
      meta: { titleKey: "welcome.title", showNav: false }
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
  const titleKey = to.meta.titleKey as string | undefined;
  const title = titleKey ? translateRouteTitle(titleKey) : undefined;
  document.title = title ? `${title} · CMV Meditações` : "CMV Meditações";
});

export default router;
