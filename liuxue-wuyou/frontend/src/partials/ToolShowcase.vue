<template>
  <div class="relative h-full w-full flex items-center justify-center">
    <div
      class="profileCard_container relative p-10 border-2 border-dashed rounded-full border-spacing-4 border-gray-400/50"
    >
      <button
        class="profile_item left-[45px] -top-[4px] absolute rounded-full bg-cover cursor-pointer border border-gray-400/50 p-[2px] active:scale-95 hover:scale-95 transition-all duration-500"
      >
        <span
          class="block w-[40px] h-[40px] transition-all duration-500 rounded-full z-[2] bg-white p-1"
        >
          <img :src="TongyiSvg" alt="Qwen3-VL 视觉模型" class="w-full h-full" />
        </span>
      </button>

      <button
        class="profile_item right-[45px] -top-[4px] absolute rounded-full bg-cover cursor-pointer border border-gray-400/50 p-[2px] active:scale-95 hover:scale-95 transition-all duration-500"
      >
        <span
          class="block w-[40px] h-[40px] transition-all duration-500 rounded-full z-[2] bg-white p-1"
        >
          <span class="flex h-full items-center justify-center text-center text-[8px] font-bold leading-tight text-indigo-700">V4.1<br />Flash</span>
        </span>
      </button>

      <button
        class="profile_item -left-4 top-20 absolute rounded-full bg-cover cursor-pointer border border-gray-400/50 p-[2px] active:scale-95 hover:scale-95 transition-all duration-500"
      >
        <span
          class="block w-[40px] h-[40px] transition-all duration-500 rounded-full z-[2] bg-white p-1"
        >
          <span class="flex h-full items-center justify-center text-center text-[8px] font-bold leading-tight text-emerald-600">Vue 3</span>
        </span>
      </button>

      <button
        class="profile_item -right-4 top-20 absolute rounded-full bg-cover cursor-pointer border border-gray-400/50 p-[2px] active:scale-95 hover:scale-95 transition-all duration-500"
      >
        <span
          class="block w-[40px] h-[40px] transition-all duration-500 rounded-full z-[2] bg-white p-1"
        >
          <img :src="viteSvg" alt="Vite" class="w-full h-full" />
        </span>
      </button>

      <button
        class="profile_item bottom-8 -left-0 absolute rounded-full bg-cover cursor-pointer border border-gray-400/50 p-[2px] active:scale-95 hover:scale-95 transition-all duration-500"
      >
        <span
          class="block w-[40px] h-[40px] transition-all duration-500 rounded-full z-[2] bg-white p-1"
        >
          <span class="flex h-full items-center justify-center text-[9px] font-bold text-emerald-800">Django</span>
        </span>
      </button>

      <button
        class="profile_item bottom-8 -right-0 absolute rounded-full bg-cover cursor-pointer border border-gray-400/50 p-[2px] active:scale-95 hover:scale-95 transition-all duration-500"
      >
        <span
          class="block w-[40px] h-[40px] transition-all duration-500 rounded-full z-[2] bg-white p-1"
        >
          <span class="flex h-full items-center justify-center text-[9px] font-bold text-blue-800">MySQL</span>
        </span>
      </button>

      <button
        class="profile_item right-[40%] -bottom-4 absolute rounded-full bg-cover cursor-pointer border border-gray-400/50 p-[2px] active:scale-95 hover:scale-95 transition-all duration-500"
      >
        <span
          class="block w-[40px] h-[40px] transition-all duration-500 rounded-full z-[2] bg-white p-1"
        >
          <span class="flex h-full items-center justify-center text-[10px] font-bold text-emerald-800">DRF</span>
        </span>
      </button>

      <button
        class="profile_item w-[200px] h-[200px] p-1 border-2 rounded-full hover:border-gray-400/50 cursor-pointer transition-all duration-500 z-0"
      >
        <div
          class="w-full bg-white h-full flex items-center justify-center p-2 rounded-full active:scale-95 hover:scale-95 object-cover transition-all duration-500"
        >
          <span class="w-16 h-16 inline-block flex items-center justify-center">
            <div style="transform: scale(0.6); transform-origin: top left; margin: -42px 0 0 -42px">
              <RealEarth />
            </div>
          </span>
        </div>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import RealEarth from './RealEarth.vue'
import TongyiSvg from '../images/llms/Tongyi.svg'
import viteSvg from '../images/programLanguages/vite.svg'
</script>
