<!--
Created by Nicolas Torquet at 27/10/2023
torquetn@igbmc.fr
Copyright: CNRS - INSERM - UNISTRA - ICS - IGBMC
CNRS - Mouse Clinical Institute
PHENOMIN, CNRS UMR7104, INSERM U964, Université de Strasbourg
Code under GPL v3.0 licence
-->
<script setup>
import { Users, AudioLines, MonitorCog, Database, Mic } from '@lucide/vue';
import { ref } from 'vue';
import { useDisplay } from 'vuetify';
import { christmas } from '@/composables/useChristmas';

const drawer = ref(false);
const { smAndDown } = useDisplay();

const links = [
  { to: '/vocalizations', label: 'Vocalizations', icon: AudioLines },
  { to: '/software', label: 'Software', icon: MonitorCog },
  { to: '/hardware', label: 'Hardware', icon: Mic },
  { to: '/dataset', label: 'Dataset', icon: Database },
  { to: '/team', label: 'Team', icon: Users },
];
</script>

<template>
  <v-app-bar role="navigation" color="#0d0d0d" height="56" dense flat>
    <div v-if="christmas" class="header-snow" aria-hidden="true"></div>
    <v-row no-gutters align="center" class="header-inner w-100 flex-nowrap">
      <!-- Burger -->
      <v-col cols="auto" v-if="smAndDown">
        <v-btn icon @click="drawer = !drawer" aria-label="Toggle menu">
          <v-icon>mdi-menu</v-icon>
        </v-btn>
      </v-col>

      <!-- Logo -->
      <v-col cols="auto" class="d-flex align-center flex-shrink-1">
        <nuxt-link to="/" class="nuxt-link text-truncate" exact-active-class="active-logo">
          <!-- The picture twice: the megaphone and the mouse, each cut out of the same image so
               they can move on their own when hovered. -->
          <span class="logo-img logo-badge" role="img" aria-label="MouseTube">
            <img src="/logo_mousetube_carre.png" alt="" class="logo-layer logo-megaphone" />
            <img src="/logo_mousetube_carre.png" alt="" class="logo-layer logo-mouse" />
            <span v-if="christmas" class="logo-layer logo-mouse-hat">
              <SantaHat class="logo-hat" />
            </span>
          </span>
          <span class="ml-2 site-title">Mouse<span class="site-title-tube">Tube</span></span>
        </nuxt-link>
      </v-col>

      <!-- Navigation links -->
      <v-col cols="auto" class="nav-links d-flex justify-center align-center" v-if="!smAndDown">
        <template v-for="link in links" :key="link.to">
          <nuxt-link :to="link.to" class="nav-item" exact-active-class="active-link">
            <span class="nav-link-content">
              <component :is="link.icon" class="nav-icon audio-hover-icon" />
              <span class="nav-label">{{ link.label }}</span>
            </span>
          </nuxt-link>
        </template>
      </v-col>
    </v-row>
  </v-app-bar>

  <!-- Drawer mobile -->
  <v-navigation-drawer
    v-model="drawer"
    temporary
    location="left"
    color="black"
    class="text-white"
    :width="300"
  >
    <div class="d-flex flex-column h-100">
      <v-list nav dense>
        <template v-for="link in links" :key="link.to">
          <v-list-item :to="link.to" exact-active-class="active-link" @click="drawer = false">
            <template #prepend>
              <component
                :is="link.icon"
                class="me-3 nav-icon audio-icon audio-hover-icon"
                size="20"
              />
            </template>
            <v-list-item-title>{{ link.label }}</v-list-item-title>
          </v-list-item>
        </template>
      </v-list>
    </div>
  </v-navigation-drawer>
</template>

<style scoped>
@keyframes wiggle {
  0% {
    transform: rotate(0deg) scaleY(1);
  }
  25% {
    transform: rotate(-3deg) scaleY(1.1);
  }
  50% {
    transform: rotate(3deg) scaleY(1.05);
  }
  75% {
    transform: rotate(-2deg) scaleY(1.08);
  }
  100% {
    transform: rotate(0deg) scaleY(1);
  }
}

.nav-label {
  font-size: 17px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.85);
  transition: color 0.2s ease;
}

.nav-item:hover .audio-hover-icon {
  animation: wiggle 0.5s ease-in-out;
}

.logo-img {
  filter: grayscale(30%);
  transition:
    filter 0.3s ease,
    box-shadow 0.3s ease;
}

/* --- logo: the mouse shouts into the megaphone when the link is hovered --- */
.logo-badge {
  --logo: 60px;
  position: relative;
  display: inline-block;
  flex: none;
  width: var(--logo);
  height: var(--logo);
  border-radius: 50%;
  background: #fff;
}
.logo-layer {
  position: absolute;
  inset: 4px;
  width: calc(100% - 8px);
  height: calc(100% - 8px);
  object-fit: contain;
}
/* megaphone (left part) and mouse (right part) of the same picture */
.logo-megaphone {
  clip-path: polygon(0 0, 63% 0, 63% 56%, 52% 62%, 50% 80%, 0 80%);
  transform-origin: 55% 60%;
}
.logo-mouse-hat {
  transform-origin: 75% 90%; /* as the mouse */
}
.logo-mouse {
  clip-path: polygon(63% 0, 100% 0, 100% 100%, 40% 100%, 40% 80%, 50% 80%, 52% 62%, 63% 56%);
  transform-origin: 75% 90%;
}
/* Christmas: the hat on the head of the mouse, and snow in the top bar */
/* on top of the head, leaning back until it rests on the back */
.logo-hat {
  position: absolute;
  left: 73.6%;
  top: 23.2%;
  width: 28%;
  transform: rotate(37deg);
  transform-origin: 16% 81%; /* the front end stays on the head */
}
.header-snow {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background-image:
    radial-gradient(circle at 24px 10px, rgba(255, 255, 255, 0.8) 1.5px, transparent 2px),
    radial-gradient(circle at 110px 38px, rgba(255, 255, 255, 0.5) 1px, transparent 1.5px),
    radial-gradient(circle at 61px 50px, rgba(255, 255, 255, 0.65) 2px, transparent 2.5px),
    radial-gradient(circle at 193px 22px, rgba(255, 255, 255, 0.4) 1.5px, transparent 2px);
  background-size:
    170px 56px,
    230px 56px,
    310px 56px,
    370px 56px;
  background-repeat: repeat; /* Vuetify turns the repeat off everywhere */
  animation: header-snow 5s linear infinite;
}
@keyframes header-snow {
  to {
    background-position: 0 56px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .header-snow {
    animation: none;
  }
}

/* rings that spread from the logo, like a sound */
.logo-badge::before,
.logo-badge::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid #e53935;
  opacity: 0;
  pointer-events: none;
}

.nuxt-link:hover .logo-megaphone {
  animation: megaphone-shake 0.7s ease-in-out infinite;
}
.nuxt-link:hover .logo-mouse,
.nuxt-link:hover .logo-mouse-hat {
  animation: mouse-squeak 0.7s ease-in-out infinite;
}
.nuxt-link:hover .logo-badge::before {
  animation: sound-ring 1.6s ease-out infinite;
}
.nuxt-link:hover .logo-badge::after {
  animation: sound-ring 1.6s ease-out 0.8s infinite;
}

@keyframes megaphone-shake {
  0%,
  100% {
    transform: rotate(0deg) scale(1);
  }
  25% {
    transform: rotate(-4deg) scale(1.04);
  }
  75% {
    transform: rotate(3deg) scale(1.04);
  }
}
@keyframes mouse-squeak {
  0%,
  100% {
    transform: translateY(0) scale(1);
  }
  50% {
    transform: translateY(-1.5%) scale(1.03);
  }
}
@keyframes sound-ring {
  0% {
    transform: scale(1);
    opacity: 0.7;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

/* the title: "Tube" is red, as on the megaphone, when hovered and on the home page */
.site-title {
  display: inline-block;
  padding-right: 6px; /* room for the shift on hover: the link clips what overflows */
  transition: transform 0.25s ease;
}
.site-title-tube {
  transition: color 0.25s ease;
}
.nuxt-link:hover .site-title {
  transform: translateX(3px);
}
.nuxt-link:hover .site-title-tube,
.active-logo .site-title-tube {
  color: #e53935;
}

@media (prefers-reduced-motion: reduce) {
  .nuxt-link:hover .logo-megaphone,
  .nuxt-link:hover .logo-mouse,
  .nuxt-link:hover .logo-mouse-hat,
  .nuxt-link:hover .logo-badge::before,
  .nuxt-link:hover .logo-badge::after {
    animation: none;
  }
  .nuxt-link:hover .site-title {
    transform: none;
  }
}

.nuxt-link:hover .logo-img,
.active-logo .logo-img {
  filter: grayscale(0%);
  box-shadow:
    inset 0 0 5px rgba(157, 157, 157, 0.5),
    inset 0 0 10px rgba(157, 157, 157, 0.3),
    inset 0 0 20px rgba(157, 157, 157, 0.2);
}

.nav-icon {
  stroke: rgba(255, 255, 255, 0.85);
  transition: stroke 0.2s ease;
  margin-right: 8px;
}

.site-title {
  color: white;
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.nuxt-link {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  color: white;
  font-weight: 700;
  font-size: 17px;
}

.nav-item {
  padding: 8px 14px;
  border-radius: 999px;
  text-decoration: none;
}

/* in the middle of the whole bar, not of the room left by the logo */
.nav-links {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  gap: clamp(4px, 2vw, 32px);
  flex-wrap: nowrap;
  white-space: nowrap;
}
/* the username can be long: it is cut, and hidden when the bar is tight */
.user-label {
  display: inline-block;
  max-width: 160px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
@media screen and (max-width: 1500px) {
  .user-label {
    display: none;
  }
}

@media screen and (max-width: 1400px) {
  .logo-badge {
    --logo: 40px;
  }
}

/* very large screens: the bar stays black from edge to edge, but its content does not spread over
   the whole width of an ultra-wide screen (the logo, the menu and the account would be a screen
   apart). It keeps the room the bar needs with the names of the entries and the user name (the
   breakpoints above are for the width of the bar, which is now this one). */
@media screen and (min-width: 1920px) {
  .header-inner {
    max-width: 1600px;
    margin-inline: auto;
    padding-inline: 16px;
  }
}

/* a narrow desktop bar: the names alone, so that the menu stays clear of the logo */
@media screen and (max-width: 1150px) {
  .nav-icon {
    display: none;
  }
}

.nav-item:hover .nav-icon,
.active-link .nav-icon {
  stroke: #e53935;
}

/* the title of the entry stays white: a soft glow that swells and fades like a sound wave (the
   logo does the same with its rings), while the icon turns red */
.nav-item:hover .nav-label,
.active-link .nav-label {
  color: #fff;
  text-shadow:
    0 0 8px rgba(255, 255, 255, 0.4),
    0 0 18px rgba(255, 255, 255, 0.15);
  animation: label-wave 2.6s ease-in-out infinite;
}
@keyframes label-wave {
  0%,
  100% {
    text-shadow:
      0 0 6px rgba(255, 255, 255, 0.3),
      0 0 14px rgba(255, 255, 255, 0.1);
  }
  50% {
    text-shadow:
      0 0 11px rgba(255, 255, 255, 0.6),
      0 0 24px rgba(255, 255, 255, 0.28);
  }
}
@media (prefers-reduced-motion: reduce) {
  .nav-item:hover .nav-label,
  .active-link .nav-label,
  .v-list-item--active .v-list-item-title,
  .v-list-item:hover .v-list-item-title {
    animation: none;
  }
}

/* the current page: a glowing name and a red bar under it, so it does not rely on colour alone */
.nav-item {
  position: relative;
}
.nav-item.active-link::after {
  content: '';
  position: absolute;
  left: 14px;
  right: 14px;
  bottom: 2px;
  height: 2px;
  border-radius: 2px;
  background: #e53935;
}

.v-list-item--active .v-list-item-title,
.v-list-item:hover .v-list-item-title {
  color: #fff;
  text-shadow:
    0 0 8px rgba(255, 255, 255, 0.4),
    0 0 18px rgba(255, 255, 255, 0.15);
  animation: label-wave 2.6s ease-in-out infinite;
}

.v-list-item--active :deep(.v-list-item__overlay),
.v-list-item:hover :deep(.v-list-item__overlay) {
  opacity: 0;
}

.v-list-item:hover .audio-hover-icon {
  animation: wiggle 0.5s ease-in-out;
  stroke: #e53935;
}

/* the mobile menu: the same look as the bar (white name with a glow, red icon on hover) */
.v-list-item:hover :deep(.v-list-item__prepend) .v-icon {
  color: #e53935;
}
.drawer-logout {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #fff;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}
.drawer-logout .nav-icon {
  margin-right: 0;
}
.drawer-logout:hover .nav-icon,
.drawer-logout:focus-visible .nav-icon {
  stroke: #e53935;
}
.drawer-logout:hover span,
.drawer-logout:focus-visible span {
  text-shadow:
    0 0 8px rgba(255, 255, 255, 0.4),
    0 0 18px rgba(255, 255, 255, 0.15);
}
.drawer-logout:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}

/* log out: only an icon (its name is in the title and for screen readers) */
.logout-button {
  border: 0;
  background: transparent;
  cursor: pointer;
}
.logout-button .nav-icon {
  margin-right: 0;
}
.logout-button:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
  border-radius: 8px;
}

/* "Add" opens a menu: an outlined pill and a caret that turns say so */
.add-button {
  border-color: rgba(255, 255, 255, 0.55);
}
.add-button:hover,
.add-button[aria-expanded='true'] {
  border-color: #fff;
  background: rgba(255, 255, 255, 0.12);
}
/* hovered: a white name that glows */
.add-button:hover,
.add-button:focus-visible,
.add-button[aria-expanded='true'] {
  text-shadow:
    0 0 8px rgba(255, 255, 255, 0.4),
    0 0 18px rgba(255, 255, 255, 0.15);
}
.add-caret {
  margin-left: 2px;
  transition: transform 0.2s ease;
}
.add-caret-open {
  transform: rotate(180deg);
}

.nav-link-content {
  display: inline-flex;
  align-items: center;
}

.nav-item {
  display: inline-flex;
  align-items: center;
}
</style>

<style>
/* the menu of the "Add" button (rendered in an overlay, so not scoped) */
.add-menu.v-overlay__content {
  border-radius: 16px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45);
}
.add-panel {
  width: 340px;
  max-width: calc(100vw - 32px);
  padding: 8px;
  background: #0d0d0d; /* the colour of the top bar it drops from */
  color: #fff;
}
.add-title {
  padding: 8px 12px 6px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #9a9a9a;
}
.add-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 10px 12px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  text-align: left;
  font: inherit;
  color: inherit;
  cursor: pointer;
  transition: background-color 0.15s ease;
}
.add-item:hover,
.add-item:focus-visible {
  background: rgba(255, 255, 255, 0.09);
  outline: none;
}
.add-icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: rgba(229, 57, 53, 0.18);
  color: #e53935;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}
.add-item:hover .add-icon,
.add-item:focus-visible .add-icon {
  background: #e53935;
  color: #fff;
}
.add-text {
  flex: 1;
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}
.add-text strong {
  font-size: 0.98rem;
}
.add-text span {
  font-size: 0.82rem;
  color: #a8a8a8;
}
/* on the button itself the count floats over the corner: it must not widen the header */
.add-dot {
  position: absolute;
  top: -6px;
  right: -8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: rgb(var(--v-theme-primary));
  color: #fff;
  font-size: 0.68rem;
  font-weight: 700;
}
.add-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  margin-left: 8px;
  padding: 0 6px;
  border-radius: 999px;
  background: rgb(var(--v-theme-primary));
  color: #fff;
  font-size: 0.72rem;
  font-weight: 700;
}
.add-go {
  color: #777;
}
.add-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 6px 4px 2px;
  padding: 10px 12px;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  font-size: 0.85rem;
  font-weight: 600;
  color: #cfcfcf !important;
  text-decoration: none;
}
/* hovered: the text stays white and glows, the icon is red */
.add-foot:hover,
.add-foot:focus-visible {
  color: #fff !important;
  text-shadow:
    0 0 8px rgba(255, 255, 255, 0.4),
    0 0 18px rgba(255, 255, 255, 0.15);
}
.add-foot:hover .v-icon,
.add-foot:focus-visible .v-icon {
  color: #e53935;
}
</style>
