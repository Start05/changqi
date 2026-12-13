<template>
  <div
    class="flex flex-col min-h-screen bg-[#F9FAFB] overflow-hidden supports-[overflow:clip]:overflow-clip"
  >
    <ResetPasswordDialog v-model:visible="showResetDialog" @completed="passwordResetCompleted" />
    <!-- Toolbar -->
    <div
      class="fixed top-6 left-0 right-0 flex justify-center z-30"
      data-aos="fade-down"
      data-aos-duration="800"
    >
      <Toolbar
        class="my-4 py-1 rounded-full bg-[#FEFFFF] bg-white w-[55%] hover:shadow-lg transition-shadow duration-500"
      >
        <template #start>
          <div class="flex items-center">
            <div class="earth-container mr-2">
              <div style="transform: scale(0.33); transform-origin: center"><RotatingEarth /></div>
            </div>

            <span class="font-bold text-xl">留学无忧</span>
          </div>
        </template>

        <template #center>
          <div v-if="userStore.isLoggedIn" class="flex gap-3 mx-4">
            <Button
              label="目的地和院校推荐"
              icon="pi pi-map-marker"
              class="p-button-text"
              @click="$router.push('/nations-recommendation')"
            />
            <Button
              label="绩点管理"
              icon="pi pi-chart-bar"
              class="p-button-text"
              @click="$router.push('/gpa-management')"
            />
            <Button
              label="智能规划"
              icon="pi pi-calendar"
              class="p-button-text"
              @click="$router.push('/intelligent-planning')"
            />
          </div>
        </template>

        <template #end>
          <div class="flex gap-2">
            <template v-if="!userStore.isLoggedIn">
              <Button
                label="体验"
                icon="pi pi-compass"
                class="p-button-text"
                @click="scrollToQaSection"
              />
              <Button label="介绍" icon="pi pi-info-circle" class="p-button-text" />
              <Button
                label="登录"
                icon="pi pi-sign-in"
                severity="primary"
                @click="openLoginDialog"
              />
            </template>
            <template v-else>
              <SplitButton
                :label="`欢迎, ${userStore.nickname}`"
                :model="userMenuItems"
                @click="confettiExplode"
                icon="pi pi-user"
                class="p-button-text"
                text
              />
            </template>
          </div>
        </template>
      </Toolbar>
      <ConfettiExplosion v-if="confettiVisable" :stageHeight="1200" />
    </div>
    <!-- 为固定定位的Toolbar创建空间 -->
    <div class="h-40"></div>
    <!-- 条纹图片 -->
    <div class="flex justify-center absolute top-0 left-0 right-0 z-1">
      <img class="max-w-none" :src="stripesImage" width="768" height="432" alt="Stripes" />
    </div>
    <!-- 背景晕染色 -->
    <div
      class="absolute left-1/2 -translate-x-1/2 -top-32 ml-[580px] pointer-events-none"
      aria-hidden="true"
    >
      <div
        class="w-80 h-80 rounded-full bg-linear-to-tr from-blue-500 opacity-50 blur-[160px] will-change-[filter]"
      ></div>
    </div>
    <div
      class="absolute left-1/2 -translate-x-1/2 top-[420px] ml-[380px] pointer-events-none"
      aria-hidden="true"
    >
      <div
        class="w-80 h-80 rounded-full bg-linear-to-tr from-blue-500 to-gray-900 opacity-50 blur-[160px] will-change-[filter]"
      ></div>
    </div>
    <div
      class="absolute left-1/2 -translate-x-1/2 top-[640px] -ml-[300px] pointer-events-none"
      aria-hidden="true"
    >
      <div
        class="w-80 h-80 rounded-full bg-linear-to-tr from-blue-500 to-gray-900 opacity-50 blur-[160px] will-change-[filter]"
      ></div>
    </div>

    <!-- 主要内容 -->
    <div class="w-full flex justify-center">
      <main class="w-[60%] mx-auto px-4 relative flex flex-col items-center">
        <!-- 国旗展示 -->
        <div
          class="relative z-20 mb-6 border-y [border-image:linear-gradient(to_right,transparent,--theme(--color-slate-300/.8),transparent)1]"
          data-aos="fade-up"
          data-aos-duration="800"
        >
          <div class="flex justify-center -space-x-10 -mx-0.5 flag-overlap">
            <img
              v-for="(flag, index) in [
                auFlag,
                caFlag,
                hkFlag,
                myFlag,
                jpFlag,
                gbFlag,
                usFlag,
                krFlag,
                sgFlag,
                atFlag,
                beFlag,
                chFlag,
                deFlag,
              ]"
              :key="index"
              class="rounded-full border-2 border-gray-50 box-content hover:z-10 hover:scale-110 transition-all"
              :src="flag"
              width="32"
              height="32"
              :alt="`Flag ${index + 1}`"
            />
          </div>
        </div>

        <!-- 主标题 -->
        <h1
          class="text-5xl md:text-6xl mt-1 mb-6 border-y [border-image:linear-gradient(to_right,transparent,--theme(--color-slate-300/.8),transparent)1] z-20"
          data-aos="zoom-y-out"
          data-aos-delay="150"
        >
          AI大模型双驱动多模态留学推荐规划平台
        </h1>
        <!-- 副标题和按钮组 -->
        <div class="max-w-3xl mx-auto z-20 mt-5" data-aos="fade-up" data-aos-delay="200">
          <p class="text-lg text-gray-700 mb-8 text-center">
            基于 V4.1 Flash 文本大模型与 Qwen3-VL 视觉大模型双驱动，结合你的成绩与偏好生成留学方案，让每一步准备都更清晰。
          </p>
          <!-- 副标题下的开始体验和了解更多按钮 -->
          <div
            class="relative before:absolute before:inset-0 before:border-y before:[border-image:linear-gradient(to_right,transparent,--theme(--color-slate-300/.8),transparent)1]"
          >
            <div class="relative max-w-xs mx-auto sm:max-w-none sm:flex sm:justify-center">
              <Button
                label="开始体验"
                icon="pi pi-play"
                iconPos="right"
                severity="primary"
                class="w-full mb-4 mr-4 sm:w-auto sm:mb-0 shadow-md !rounded-xl hover:shadow-lg transition-all duration-300"
                @click="scrollToQaSection"
              />
              <Button
                label="了解更多"
                icon="pi pi-info-circle"
                outlined
                class="w-full sm:w-auto !rounded-xl hover:bg-slate-100 transition-all duration-300"
              />
            </div>
          </div>
        </div>

        <!-- 技术展示柜 -->
        <ToolShowcase class="mt-15" data-aos="fade-up" data-aos-duration="1000" />

        <!-- AI回答占个空间好看点 -->
        <div class="max-w-2xl mx-auto px-4 sm:px-6" data-aos="fade-up" data-aos-duration="800">
          <div class="py-12 md:py-20">
            <div class="text-center space-y-3">
              <div
                class="relative inline-flex"
                style="transform: scale(0.5); transform-origin: center"
              >
                <ServerFloatingAnimation />
              </div>
              <p class="text-2xl font-bold text-gray-900" style="margin-top: -35px">
                “人工智能在留学相关领域中可以以更加<em class="italic text-gray-500"
                  >客观、中立、全面</em
                >的方式回答用户提出的请求 , 尽力避免人为带来的不确定性和滞后性”
              </p>
              <div class="font-medium text-gray-500 text-sm">
                <span class="text-gray-700">回答由 V4.1 Flash 生成</span>
                <span class="text-gray-400">/</span>
                <a class="text-blue-500">文本与视觉双模型协同</a>
              </div>
            </div>
          </div>
        </div>

        <!-- 单轮问答 -->
        <section
          ref="qaSection"
          class="w-full bg-gray-50 rounded-xl shadow-sm p-6 my-8"
          data-aos="fade-up"
          data-aos-duration="800"
        >
          <h2 class="text-2xl font-bold mb-4">即时体验</h2>

          <!-- 模型状态提示横幅 -->
          <div
            v-if="showModelStatusBanner"
            class="mb-4 p-3 rounded-lg flex items-center gap-3 relative"
            :class="
              userStore.isLoggedIn
                ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200'
                : 'bg-gradient-to-r from-gray-50 to-slate-100 border border-gray-200'
            "
          >
            <div
              class="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              :class="userStore.isLoggedIn ? 'bg-blue-100' : 'bg-gray-100'"
            >
              <i
                :class="[
                  userStore.isLoggedIn
                    ? 'pi pi-bolt text-blue-600'
                    : 'pi pi-info-circle text-gray-600',
                  'text-lg',
                ]"
              ></i>
            </div>

            <!-- 文本部分 -->
            <div class="flex-1">
              <p
                class="font-medium"
                :class="userStore.isLoggedIn ? 'text-blue-700' : 'text-gray-700'"
              >
                {{ userStore.isLoggedIn ? 'V4.1 Flash 完整功能已开启' : 'V4.1 Flash 体验模式' }}
              </p>
              <p class="text-sm" :class="userStore.isLoggedIn ? 'text-blue-600' : 'text-gray-600'">
                <template v-if="userStore.isLoggedIn">
                  回答由 V4.1 Flash 实时生成，复杂问题可能需要多等几秒，请保持耐心
                </template>
                <template v-else>
                  <span>登录后可保存推荐与规划结果，随时回来继续</span>
                  <button
                    class="ml-2 underline text-primary hover:text-primary-600 focus:outline-none"
                    @click="openLoginDialog"
                  >
                    立即登录
                  </button>
                </template>
              </p>
            </div>
            <!-- 徽章部分 -->
            <div class="flex-shrink-0">
              <Badge value="V4.1 Flash" severity="info" />
            </div>

            <!-- 关闭按钮 -->
            <button
              class="ml-2 flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center hover:bg-black hover:bg-opacity-10 transition-colors"
              @click="closeModelStatusBanner"
              title="关闭提示"
            >
              <i class="pi pi-times text-gray-500 text-sm"></i>
            </button>
          </div>

          <div class="space-y-4">
            <!-- 问题区域 -->
            <div class="bg-white p-4 rounded-lg shadow-sm border-l-4 border-blue-500">
              <div class="flex items-center justify-between">
                <template v-if="!isEditing">
                  <p class="font-medium text-gray-800">{{ question }}</p>
                  <Button
                    label="尝试一下"
                    icon="pi pi-pencil"
                    size="small"
                    class="p-button-text p-button-sm"
                    @click="startEditing"
                  />
                </template>
                <div v-else class="w-full flex items-center gap-2">
                  <InputText
                    v-model="editingQuestion"
                    class="w-full"
                    placeholder="输入你的问题..."
                    @keyup.enter="submitQuestion"
                    autofocus
                    :disabled="isSubmitting"
                  />
                  <Button
                    icon="pi pi-check"
                    severity="success"
                    @click="submitQuestion"
                    :disabled="isSubmitting"
                    :loading="isSubmitting"
                  />
                  <Button
                    icon="pi pi-times"
                    severity="secondary"
                    @click="cancelEditing"
                    :disabled="isSubmitting"
                  />
                </div>
              </div>
            </div>

            <!-- 回答区域 -->
            <div class="bg-blue-50 p-4 rounded-lg shadow-sm">
              <div class="markdown-body text-gray-700" v-html="typingHtml"></div>
              <div v-if="isSubmitting" class="mt-2 text-sm text-gray-500 flex items-center">
                <i class="pi pi-spin pi-spinner mr-2"></i>
                <span>正在思考中，已等待 {{ waitTime }} 秒...</span>
              </div>
              <div class="mt-3 text-xs text-gray-500 flex items-center">
                <template v-if="showModelInfo && modelInfo">
                  <span v-if="modelIcon" class="mr-1">
                    <img :src="modelIcon" alt="模型图标" class="inline-block h-3.5 w-3.5" />
                  </span>
                  回答来自 {{ modelLabel }} · 基于公开数据
                </template>
                <template v-else> 回答来自 AI 助手 · 基于公开数据 </template>
              </div>
            </div>
          </div>
        </section>

        <!-- 功能介绍 -->
        <section class="mb-12">
          <div class="text-center mb-12">
            <h2 class="text-3xl font-bold mb-3">核心功能</h2>
            <p class="text-gray-600 max-w-2xl mx-auto">
              我们的AI驱动平台提供全方位的留学规划服务，从院校选择到成绩管理，再到个性化学习路径规划
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <!-- 目的地和院校推荐 -->
            <div
              class="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group"
              data-aos="fade-up"
              data-aos-delay="100"
            >
              <div
                class="absolute -right-12 -top-12 w-40 h-40 bg-blue-50 rounded-full opacity-70 group-hover:scale-125 transition-transform duration-500"
              ></div>

              <div class="relative z-10">
                <div
                  class="bg-indigo-100 w-16 h-16 rounded-xl flex items-center justify-center mb-4 transform group-hover:rotate-6 transition-transform duration-300"
                >
                  <i class="pi pi-map-marker text-indigo-600 text-2xl"></i>
                </div>
                <h3 class="text-xl font-bold mb-3 text-gray-800">目的地和院校推荐</h3>
                <p class="text-gray-600 mb-4">
                  基于您的学术背景、职业目标和个人偏好，我们的AI将智能匹配最适合您的留学国家和高校，提供量身定制的推荐方案，让您的选择更加精准。
                </p>
                <Button
                  label="探索目的地"
                  icon="pi pi-arrow-right"
                  text
                  class="p-0 font-medium"
                  @click="$router.push('/nations-recommendation')"
                />
              </div>
            </div>

            <!-- 绩点管理 -->
            <div
              class="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group"
              data-aos="fade-up"
              data-aos-delay="200"
            >
              <div
                class="absolute -right-12 -top-12 w-40 h-40 bg-green-50 rounded-full opacity-70 group-hover:scale-125 transition-transform duration-500"
              ></div>

              <div class="relative z-10">
                <div
                  class="bg-green-100 w-16 h-16 rounded-xl flex items-center justify-center mb-4 transform group-hover:rotate-6 transition-transform duration-300"
                >
                  <i class="pi pi-chart-bar text-green-600 text-2xl"></i>
                </div>
                <h3 class="text-xl font-bold mb-3 text-gray-800">绩点管理</h3>
                <p class="text-gray-600 mb-4">
                  轻松追踪和管理您的学术成就，智能计算GPA并提供潜在提升分析。我们的系统可帮助您清晰了解当前学术状况，确保您达到理想院校的录取标准。
                </p>
                <Button
                  label="管理成绩"
                  icon="pi pi-arrow-right"
                  text
                  class="p-0 font-medium"
                  @click="$router.push('/nations-recommendation')"
                />
              </div>
            </div>

            <!-- 智能规划 -->
            <div
              class="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-all duration-300 relative overflow-hidden group"
              data-aos="fade-up"
              data-aos-delay="300"
            >
              <div
                class="absolute -right-12 -top-12 w-40 h-40 bg-purple-50 rounded-full opacity-70 group-hover:scale-125 transition-transform duration-500"
              ></div>

              <div class="relative z-10">
                <div
                  class="bg-purple-100 w-16 h-16 rounded-xl flex items-center justify-center mb-4 transform group-hover:rotate-6 transition-transform duration-300"
                >
                  <i class="pi pi-calendar text-purple-600 text-2xl"></i>
                </div>
                <h3 class="text-xl font-bold mb-3 text-gray-800">智能规划</h3>
                <p class="text-gray-600 mb-4">
                  从申请时间节点到语言考试准备，再到签证办理流程，我们的AI将为您制定完整的留学时间线。个性化的路线图让您的留学之旅井然有序，不错过任何重要节点。
                </p>
                <Button
                  label="开始规划"
                  icon="pi pi-arrow-right"
                  text
                  class="p-0 font-medium"
                  @click="$router.push('/intelligent-planning')"
                />
              </div>
            </div>
          </div>
        </section>

        <!-- 服务数据统计 -->
        <section
          class="w-full py-12 border-t border-gray-200"
          data-aos="fade-up"
          data-aos-duration="800"
        >
          <div class="text-center mb-10">
            <h2 class="text-3xl font-bold mb-2">数据统计</h2>
            <p class="text-gray-600">实时数据展示我们的服务规模</p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 stats-section">
            <!-- 注册用户量 -->
            <div
              class="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col items-center stats-section"
            >
              <div class="bg-blue-100 w-14 h-14 rounded-full flex items-center justify-center mb-4">
                <i class="pi pi-users text-blue-600 text-xl"></i>
              </div>
              <div class="text-4xl font-bold text-gray-800 mb-1" ref="userCountRef">0</div>
              <div class="text-gray-500 font-medium">注册用户</div>
            </div>

            <!-- 回答数量 -->
            <div
              class="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col items-center"
            >
              <div
                class="bg-green-100 w-14 h-14 rounded-full flex items-center justify-center mb-4"
              >
                <i class="pi pi-comments text-green-600 text-xl"></i>
              </div>
              <div class="text-4xl font-bold text-gray-800 mb-1" ref="answerCountRef">0</div>
              <div class="text-gray-500 font-medium">AI回答数量</div>
            </div>

            <!-- 生成推荐数量 -->
            <div
              class="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col items-center"
            >
              <div
                class="bg-purple-100 w-14 h-14 rounded-full flex items-center justify-center mb-4"
              >
                <i class="pi pi-star text-purple-600 text-xl"></i>
              </div>
              <div class="text-4xl font-bold text-gray-800 mb-1" ref="recommendationCountRef">
                0
              </div>
              <div class="text-gray-500 font-medium">生成推荐数量</div>
            </div>

            <!-- 生成规划数量 -->
            <div
              class="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col items-center"
            >
              <div
                class="bg-orange-100 w-14 h-14 rounded-full flex items-center justify-center mb-4"
              >
                <i class="pi pi-calendar text-orange-600 text-xl"></i>
              </div>
              <div class="text-4xl font-bold text-gray-800 mb-1" ref="planCountRef">0</div>
              <div class="text-gray-500 font-medium">留学规划数量</div>
            </div>
          </div>
        </section>

        <!-- Footer -->
        <section class="w-full py-8 border-t border-gray-200 mt-8">
          <div class="flex flex-col items-center text-center">
            <div class="flex items-center mb-4">
              <i class="pi pi-code text-gray-600 text-xl mr-2"></i>
              <span class="text-gray-600 font-medium">Vue 3 · Django REST Framework · MySQL</span>
            </div>

            <div class="text-gray-500 text-sm">
              <div>© {{ new Date().getFullYear() }} 留学无忧 - All Rights Reserved</div>
            </div>
          </div>

          <div class="text-center mt-6 text-xs text-gray-400">
            <p>使用智能技术助力留学规划，让每一步决策更加精准</p>
          </div>
        </section>
      </main>
    </div>

    <!-- 登录对话框 -->
    <Dialog
      v-model:visible="showLoginDialog"
      modal
      header="欢迎登录"
      :style="{ width: '400px' }"
      :closable="true"
      :draggable="false"
      class="login-dialog"
    >
      <form class="flex flex-col" :aria-busy="isLogining" @submit.prevent="handleLogin">
        <!-- 输入表单区域 -->
        <div class="space-y-4 mt-4">
          <div class="w-full">
            <FloatLabel variant="on">
              <InputText
                id="username"
                v-model="loginForm.username"
                autocomplete="username"
                class="w-full rounded-lg"
                :invalid="usernameError && submitted"
              />
              <label for="username">用户名</label>
            </FloatLabel>
          </div>

          <div class="w-full">
            <FloatLabel variant="on">
              <Password
                inputId="password"
                v-model="loginForm.password"
                :inputProps="{ autocomplete: 'current-password' }"
                toggleMask
                class="w-full rounded-lg"
                :invalid="passwordError && submitted"
                :feedback="false"
                inputClass="w-full"
              />
              <label for="password">密码</label>
            </FloatLabel>
          </div>

          <div class="flex justify-between items-center">
            <div class="flex items-center">
              <Checkbox v-model="loginForm.rememberMe" :binary="true" inputId="rememberMe" />
              <label for="rememberMe" class="ml-2 text-sm text-gray-600">记住我</label>
            </div>
            <button type="button" class="text-sm text-blue-700 hover:underline" @click="openResetDialog">
              忘记密码？
            </button>
          </div>
        </div>

        <div class="mt-6 space-y-3">
          <Button
            type="submit"
            label="登录"
            icon="pi pi-sign-in"
            class="w-full shadow-md rounded-xl hover:shadow-lg transition-all duration-300"
            severity="primary"
            :loading="isLogining"
            :disabled="isLogining"
          />

          <div class="text-center text-gray-500 my-2 text-sm">或者</div>

          <Button
            type="button"
            label="注册账号"
            icon="pi pi-user-plus"
            outlined
            class="w-full rounded-xl hover:bg-slate-100 transition-all duration-300"
            @click="goToRegister"
          />
        </div>
      </form>
    </Dialog>

    <!-- 注册对话框 -->
    <Dialog
      v-model:visible="showRegisterDialog"
      modal
      header="创建新账号"
      :style="{ width: '500px' }"
      :closable="true"
      :draggable="false"
      class="register-dialog"
    >
      <Stepper v-model:value="activeStep" class="w-full">
        <StepList>
          <!-- 步骤1：账号密码 -->
          <Step v-slot="{ activateCallback, value, a11yAttrs }" asChild :value="1">
            <div class="flex flex-row flex-auto gap-2" v-bind="a11yAttrs.root">
              <button
                class="bg-transparent border-0 inline-flex flex-col gap-2"
                @click="activateCallback"
                v-bind="a11yAttrs.header"
              >
                <span
                  :class="[
                    'rounded-full border-2 w-10 h-10 inline-flex items-center justify-center',
                    {
                      'bg-primary text-primary-contrast border-primary':
                        Number(value) <= activeStep,
                      'border-surface-200 dark:border-surface-700': Number(value) > activeStep,
                    },
                  ]"
                >
                  <i class="pi pi-user" />
                </span>
                <span class="text-xs whitespace-nowrap">账号信息</span>
              </button>
              <Divider />
            </div>
          </Step>

          <!-- 步骤2：邮箱验证 -->
          <Step v-slot="{ activateCallback, value, a11yAttrs }" asChild :value="2">
            <div class="flex flex-row flex-auto gap-2 pl-2" v-bind="a11yAttrs.root">
              <button
                class="bg-transparent border-0 inline-flex flex-col gap-2"
                @click="activateCallback"
                v-bind="a11yAttrs.header"
                :disabled="activeStep < 2"
              >
                <span
                  :class="[
                    'rounded-full border-2 w-10 h-10 inline-flex items-center justify-center',
                    {
                      'bg-primary text-primary-contrast border-primary':
                        Number(value) <= activeStep,
                      'border-surface-200 dark:border-surface-700': Number(value) > activeStep,
                    },
                  ]"
                >
                  <i class="pi pi-envelope" />
                </span>
                <span class="text-xs">邮箱</span>
              </button>
              <Divider />
            </div>
          </Step>

          <!-- 步骤3：注册完成 -->
          <Step v-slot="{ activateCallback, value, a11yAttrs }" asChild :value="3">
            <div class="flex flex-row pl-2" v-bind="a11yAttrs.root">
              <button
                class="bg-transparent border-0 inline-flex flex-col gap-2"
                @click="activateCallback"
                v-bind="a11yAttrs.header"
                :disabled="activeStep < 3"
              >
                <span
                  :class="[
                    'rounded-full border-2 w-10 h-10 inline-flex items-center justify-center',
                    {
                      'bg-primary text-primary-contrast border-primary':
                        Number(value) <= activeStep,
                      'border-surface-200 dark:border-surface-700': Number(value) > activeStep,
                    },
                  ]"
                >
                  <i class="pi pi-check" />
                </span>
                <span class="text-xs whitespace-nowrap">完成注册</span>
              </button>
            </div>
          </Step>
        </StepList>

        <StepPanels>
          <!-- 步骤1面板：账号密码 -->
          <StepPanel v-slot="{ activateCallback }" :value="1">
            <div class="flex flex-col gap-4 mx-auto" style="min-height: 16rem">
              <div class="text-center my-2 text-xl font-medium">创建您的账号</div>

              <!-- 用户名输入框部分 -->
              <div class="w-full">
                <FloatLabel variant="on">
                  <InputText
                    id="register-username"
                    v-model="registerForm.username"
                    autocomplete="username"
                    maxlength="30"
                    class="w-full rounded-lg"
                    :invalid="
                      (registerUsernameError || registerUsernameFormatError) && registerSubmitted
                    "
                    v-tooltip="'用户名是登录的唯一凭证，格式为 4–30 位字母或数字'"
                  />
                  <label for="register-username">用户名</label>
                </FloatLabel>
                <small v-if="registerUsernameError && registerSubmitted" class="p-error"
                  >请输入用户名</small
                >
                <small v-else-if="registerUsernameFormatError && registerSubmitted" class="p-error">
                  用户名须为 4–30 位字母或数字
                </small>
              </div>

              <!-- 昵称输入框部分 -->
              <div class="w-full">
                <FloatLabel variant="on">
                  <InputText
                    id="register-nickname"
                    v-model="registerForm.nickname"
                    autocomplete="nickname"
                    maxlength="80"
                    class="w-full rounded-lg"
                    :invalid="registerNicknameError && registerSubmitted"
                    v-tooltip="'不同于用户名，昵称可输入任意字符包括中文'"
                  />
                  <label for="register-nickname">昵称</label>
                </FloatLabel>
                <small v-if="registerNicknameError && registerSubmitted" class="p-error"
                  >请输入昵称</small
                >
              </div>

              <!-- 密码输入框部分 -->
              <div class="w-full">
                <FloatLabel variant="on">
                  <Password
                    inputId="register-password"
                    v-model="registerForm.password"
                    :inputProps="{ autocomplete: 'new-password' }"
                    toggleMask
                    class="w-full rounded-lg"
                    :invalid="
                      (registerPasswordError || registerPasswordFormatError) && registerSubmitted
                    "
                    :feedback="true"
                    :pt="{
                      meter: { style: { height: '6px' } },
                      showIcon: { class: 'p-password-reveal-icon' },
                    }"
                    inputClass="w-full"
                    v-tooltip="'密码必须为8-12位，包含大小写字母、数字和特殊字符(.!@#$%^&*())'"
                  />
                  <label for="register-password">密码</label>
                </FloatLabel>
                <small v-if="registerPasswordError && registerSubmitted" class="p-error">
                  请设置密码
                </small>
                <small v-else-if="registerPasswordFormatError && registerSubmitted" class="p-error">
                  密码必须为8-12位，包含大小写字母、数字和特殊字符(.!@#$%^&*())
                </small>
              </div>

              <div class="w-full">
                <FloatLabel variant="on">
                  <Password
                    inputId="register-password-confirm"
                    v-model="registerForm.confirmPassword"
                    :inputProps="{ autocomplete: 'new-password' }"
                    toggleMask
                    class="w-full rounded-lg"
                    :invalid="(registerPasswordConfirmError || !passwordMatch) && registerSubmitted"
                    :feedback="false"
                    inputClass="w-full"
                  />
                  <label for="register-password-confirm">确认密码</label>
                </FloatLabel>
                <small v-if="registerPasswordConfirmError && registerSubmitted" class="p-error"
                  >请确认密码</small
                >
                <small
                  v-if="!registerPasswordConfirmError && !passwordMatch && registerSubmitted"
                  class="p-error"
                  >两次密码输入不一致</small
                >
              </div>
            </div>

            <div class="flex pt-4 justify-end">
              <Button
                label="下一步"
                icon="pi pi-arrow-right"
                iconPos="right"
                @click="validateStep1(activateCallback)"
              />
            </div>
          </StepPanel>

          <!-- 步骤2面板：邮箱验证 -->
          <StepPanel v-slot="{ activateCallback }" :value="2">
            <div class="flex flex-col gap-4 mx-auto" style="min-height: 16rem">
              <div class="text-center my-2 text-xl font-medium">验证您的邮箱</div>

              <div class="w-full">
                <FloatLabel variant="on">
                  <InputText
                    id="register-email"
                    v-model="registerForm.email"
                    class="w-full rounded-lg"
                    :invalid="registerEmailError && registerSubmitted"
                  />
                  <label for="register-email">邮箱</label>
                </FloatLabel>
                <small v-if="registerEmailError && registerSubmitted" class="p-error"
                  >请输入有效的邮箱地址</small
                >
              </div>

              <div class="flex gap-2 w-full">
                <div class="flex-1">
                  <FloatLabel variant="on">
                    <InputText
                      id="register-captcha"
                      v-model="registerForm.captchaCode"
                      class="w-full rounded-lg"
                      :invalid="registerCaptchaError && registerSubmitted"
                    />
                    <label for="register-captcha">图形验证码</label>
                  </FloatLabel>
                </div>
                <div class="w-24 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <!-- 图片验证码 -->
                  <button type="button" aria-label="刷新图形验证码" @click="refreshCaptchaCode">
                    <img v-if="captchaCodeImageBase64" :src="captchaCodeImageBase64" alt="图形验证码" class="h-8" />
                    <span v-else>加载验证码</span>
                  </button>
                </div>
              </div>

              <div class="flex gap-2 w-full">
                <div class="flex-1">
                  <FloatLabel variant="on">
                    <InputText
                      id="register-email-code"
                      v-model="registerForm.emailCode"
                      class="w-full rounded-lg"
                      :invalid="registerEmailCodeError && registerSubmitted"
                    />
                    <label for="register-email-code">邮箱验证码</label>
                  </FloatLabel>
                  <small v-if="registerEmailCodeError && registerSubmitted" class="p-error"
                    >请输入邮箱验证码</small
                  >
                </div>
                <Button
                  :disabled="
                    !isEmailValid ||
                    registerForm.captchaCode.length !== 6 ||
                    emailCodeSending ||
                    emailCodeCountdown > 0
                  "
                  class="self-start mt-1 h-10"
                  :class="emailCodeCountdown > 0 ? 'p-button-outlined' : ''"
                  :loading="emailCodeSending"
                  @click="sendEmailCode"
                >
                  {{ emailCodeCountdown > 0 ? `重新获取(${emailCodeCountdown}s)` : '获取验证码' }}
                </Button>
              </div>
            </div>

            <div class="flex pt-4 justify-between">
              <Button
                label="返回"
                severity="secondary"
                icon="pi pi-arrow-left"
                @click="activateCallback(1)"
              />
              <Button
                label="下一步"
                icon="pi pi-arrow-right"
                iconPos="right"
                :loading="isRegistering"
                :disabled="emailCodeSending"
                @click="validateStep2(activateCallback)"
              />
            </div>
          </StepPanel>

          <!-- 步骤3面板：注册完成 -->
          <StepPanel :value="3">
            <div class="flex flex-col gap-4 mx-auto" style="min-height: 16rem">
              <div class="text-center my-2 text-xl font-medium">注册成功</div>

              <div class="text-center py-6">
                <div
                  class="w-20 h-20 rounded-full bg-green-100 mx-auto flex items-center justify-center mb-4"
                >
                  <i class="pi pi-check text-green-600 text-4xl"></i>
                </div>
                <p class="text-lg text-gray-800 mb-2">🎉您的账号已成功创建</p>
                <p class="text-sm text-gray-600">
                  欢迎加入我们的平台，现在您可以登录并开始使用我们的服务。
                </p>
              </div>
            </div>

            <div class="flex pt-4 justify-center">
              <Button
                label="返回登录"
                icon="pi pi-sign-in"
                class="px-5"
                @click="completeRegistration"
              />
            </div>
          </StepPanel>
        </StepPanels>
      </Stepper>
    </Dialog>
  </div>
</template>

<script setup lang="ts" name="IndexPage">
import RotatingEarth from '@/partials/RotatingEarth.vue'
import ToolShowcase from '@/partials/ToolShowcase.vue'
import ServerFloatingAnimation from '@/partials/ServerFloatingAnimation.vue'
import stripesImage from '../images/stripes.svg'
//#region 引入旗帜
import auFlag from '../images/flags/1x1/au.svg'
import caFlag from '../images/flags/1x1/ca.svg'
import gbFlag from '../images/flags/1x1/gb.svg'
import usFlag from '../images/flags/1x1/us.svg'
import myFlag from '../images/flags/1x1/my.svg'
import hkFlag from '../images/flags/1x1/hk.svg'
import jpFlag from '../images/flags/1x1/jp.svg'
import krFlag from '../images/flags/1x1/kr.svg'
import sgFlag from '../images/flags/1x1/sg.svg'
import atFlag from '../images/flags/1x1/at.svg'
import beFlag from '../images/flags/1x1/be.svg'
import chFlag from '../images/flags/1x1/ch.svg'
import deFlag from '../images/flags/1x1/de.svg'
//#endregion
import TongyiSvg from '../images/llms/Tongyi.svg'
import { CountUp } from 'countup.js'
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { api, apiMessage, getData, postData } from '@/api/apiFactory'
import { useRoute, useRouter } from 'vue-router'
import ResetPasswordDialog from '@/partials/ResetPasswordDialog.vue'
import type { UserAccount } from '@/stores/userStore'
import emitter from '@/utilities/emitter'
import { useUserStore } from '@/stores/userStore'

const userStore = useUserStore()
const route = useRoute()
const router = useRouter()

const userCountRef = ref<HTMLElement | null>(null)
const answerCountRef = ref<HTMLElement | null>(null)
const recommendationCountRef = ref<HTMLElement | null>(null)
const planCountRef = ref<HTMLElement | null>(null)

onMounted(() => {
  const options = {
    duration: 2.5,
    useEasing: true,
    useGrouping: true,
    separator: ',',
    decimal: '.',
  }

  // 创建交叉观察器，用于统计数字在进入视口后才开始播放动画
  const statsSection = document.querySelector('.stats-section')
  if (statsSection) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          // 当元素可见时才开始动画
          if (userCountRef.value) {
            new CountUp(userCountRef.value, 89, options).start()
          }
          if (answerCountRef.value) {
            new CountUp(answerCountRef.value, 48944, options).start()
          }
          if (recommendationCountRef.value) {
            new CountUp(recommendationCountRef.value, 964, options).start()
          }
          if (planCountRef.value) {
            new CountUp(planCountRef.value, 82, options).start()
          }
          observer.disconnect()
        }
      },
      { threshold: 0.1 },
    )

    observer.observe(statsSection)
  }

  // 检查用户是否之前关闭过横幅
  if (localStorage.getItem('hideModelStatusBanner') === 'true') {
    showModelStatusBanner.value = false
  }
})

//#region 礼花爆炸小特效
import ConfettiExplosion from 'vue-confetti-explosion'
const confettiVisable = ref(false)

const confettiExplode = async () => {
  confettiVisable.value = false
  await nextTick()
  confettiVisable.value = true
}
//#endregion

//#region 页面滚动
// 滚动引用
const qaSection = ref<HTMLElement | null>(null)

// 滚动到问答区域
const scrollToQaSection = () => {
  if (!qaSection.value) return
  ;(qaSection.value as HTMLElement).scrollIntoView({
    behavior: 'smooth',
    block: 'start',
  })

  // 添加高亮动画效果
  setTimeout(() => {
    if (!qaSection.value) return
    qaSection.value.classList.add('highlight-section')
    setTimeout(() => {
      if (!qaSection.value) return
      qaSection.value.classList.remove('highlight-section')
    }, 1500)
  }, 800)
}
//#endregion

//#region 即时问答相关
import MarkdownIt from 'markdown-it'

const showModelStatusBanner = ref(true) // 控制模型状态提示横幅的显示
const isSubmitting = ref(false) // 控制提交状态
const waitTime = ref(0) // 等待时间计数器
let waitTimer: number | null = null // 等待时间计时器

// 关闭模型状态提示横幅
const closeModelStatusBanner = () => {
  showModelStatusBanner.value = false

  localStorage.setItem('hideModelStatusBanner', 'true')
}

// 当用户登录状态改变时，重新显示横幅
watch(
  () => userStore.isLoggedIn,
  (newValue, oldValue) => {
    if (newValue !== oldValue) {
      showModelStatusBanner.value = true
      localStorage.removeItem('hideModelStatusBanner')
    }
  },
)

const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: true, // 自动转换换行符为<br>
})

// 模型信息存储
const modelInfo = ref('')
const showModelInfo = ref(false)

// 根据模型名称返回对应图标
const modelIcon = computed(() => {
  if (!modelInfo.value) return null

  if (
    modelInfo.value.toLowerCase().includes('qwen') ||
    modelInfo.value.toLowerCase().includes('tongyi')
  ) {
    return TongyiSvg
  }
  return null
})

// 展示用名称：接口返回的是内部模型 ID
const modelLabel = computed(() => {
  const raw = modelInfo.value.toLowerCase()
  if (raw.includes('deepseek') || raw.includes('v4.1')) return 'V4.1 Flash'
  if (raw.includes('qwen') || raw.includes('tongyi')) return 'Qwen3-VL'
  return modelInfo.value
})

const isEditing = ref(false)
const question = ref('请介绍一下英国的留学申请流程？')
const editingQuestion = ref('')
const answer = ref(`
`)

// 显示打字效果的HTML
const typingHtml = computed(() => {
  return md.render(typingText.value)
})

// 用于打字效果的变量
const typingText = ref(`<p>英国留学申请流程主要包括以下几个步骤：</p>
<ol>
<li><strong>选择学校和专业</strong>：根据自身条件和兴趣确定意向院校和专业</li>
<li><strong>准备申请材料</strong>：包括个人陈述、推荐信、成绩单、语言成绩等</li>
<li><strong>在UCAS系统提交申请</strong>（本科）或直接向学校申请（研究生）</li>
<li><strong>等待录取结果</strong>：通常需要4-8周</li>
<li><strong>获得录取后申请签证</strong>：准备资金证明和其他签证材料</li>
<li><strong>行前准备</strong>：安排住宿、购买机票和保险等</li>
</ol>`)
const isTyping = ref(false)
let typingTimer: number | null = null
const typingSpeed = 10 // 越小越快

// 监听answer变化，开始打字效果
watch(answer, (newValue) => {
  // 清除旧的计时器
  if (typingTimer) clearInterval(typingTimer)

  // 如果是加载状态消息，直接显示
  if (newValue.includes('正在为您查询')) {
    typingText.value = newValue
    return
  }

  // 开始打字效果
  startTypingEffect(newValue)
})

function startTypingEffect(text: string) {
  let index = 0
  typingText.value = ''
  isTyping.value = true

  typingTimer = window.setInterval(() => {
    if (index < text.length) {
      // 每次增加一个字符
      typingText.value += text[index]
      index++
    } else {
      // 完成打字
      clearInterval(typingTimer as number)
      isTyping.value = false
    }
  }, typingSpeed)
}

// 点击之后开始编辑问题
const startEditing = () => {
  editingQuestion.value = question.value
  isEditing.value = true
}

const cancelEditing = () => {
  isEditing.value = false
  editingQuestion.value = ''
}

const submitQuestion = async () => {
  // 设置提交状态
  isSubmitting.value = true
  waitTime.value = 0

  // 启动计时器
  waitTimer = window.setInterval(() => {
    waitTime.value++
  }, 1000)

  if (editingQuestion.value.trim()) {
    question.value = editingQuestion.value
    answer.value = `正在为您查询关于"${editingQuestion.value}"的信息...`

    try {
      const response = await api.post('/ai/questions/', {
        question: editingQuestion.value,
        modelType: userStore.isLoggedIn === true ? 2 : 0,
      })
      answer.value = response.data.data.answer
      if (response.data.data.model) {
        modelInfo.value = response.data.data.model
        showModelInfo.value = true
      }
    } catch (error) {
      console.error('Error fetching answer:', error)
      answer.value = '获取答案失败，请稍后再试。'
      emitter.emit('show-toast', {
        severity: 'error',
        summary: '获取答案失败',
        detail: apiMessage(error, '获取答案失败，请稍后再试。'),
        life: 5000,
      })
    } finally {
      // 请求完成，清除状态和计时器
      isSubmitting.value = false
      if (waitTimer) {
        clearInterval(waitTimer)
        waitTimer = null
      }
    }
  }
  isEditing.value = false
}
//#endregion

//#region 登录相关
// 对话框显示控制
const showLoginDialog = ref(false)
const showResetDialog = ref(false)

function openResetDialog() {
  showLoginDialog.value = false
  showResetDialog.value = true
}

function passwordResetCompleted() {
  userStore.clearUser()
  openLoginDialog()
  emitter.emit('show-toast', { severity: 'success', summary: '密码已重置，请重新登录', life: 3500 })
}
const submitted = ref(false)
const isLogining = ref(false)

// 表单数据
const loginForm = ref({
  username: '',
  password: '',
  rememberMe: false,
})

// 错误状态计算属性
const usernameError = computed(() => !loginForm.value.username)
const passwordError = computed(() => !loginForm.value.password)

// 打开登录对话框
const openLoginDialog = () => {
  showLoginDialog.value = true
  submitted.value = false

  const rememberedUsername = localStorage.getItem('study.rememberedUsername') || ''
  loginForm.value = { username: rememberedUsername, password: '', rememberMe: Boolean(rememberedUsername) }
  localStorage.removeItem('password')
}

// 处理登录
const handleLogin = async () => {
  if (isLogining.value) return
  submitted.value = true

  // 表单验证
  if (usernameError.value || passwordError.value) {
    return
  }

  isLogining.value = true
  try {
    const identity = loginForm.value.username
    const account = await postData<
      UserAccount & { token: string; access?: string; refresh?: string }
    >('/auth/login/', {
      username: identity,
      password: loginForm.value.password,
    })
    const keep = loginForm.value.rememberMe
    if (keep) localStorage.setItem('study.rememberedUsername', identity)
    else localStorage.removeItem('study.rememberedUsername')
    const { token, access, refresh, ...details } = account
    // 优先使用 JWT access token，旧账号仍可用 Token 兜底
    userStore.setUser(details, access || token, keep, refresh)
    loginForm.value.password = ''
    showLoginDialog.value = false
    emitter.emit('show-toast', {
      severity: 'success',
      summary: '登录成功',
      detail: '欢迎回来，' + userStore.nickname,
      life: 3000,
    })
    const redirect = route.query.redirect
    const destination = typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')
      ? router.resolve(redirect)
      : undefined
    await router.replace(destination?.matched.length ? destination.fullPath : { name: 'home' })
  } catch (error) {
    interface ErrorResponse {
      status?: number
      data?: {
        message?: string
      }
    }
    const errorResponse =
      error && typeof error === 'object' && 'response' in error
        ? (error.response as ErrorResponse)
        : undefined
    if (errorResponse && errorResponse.status === 429) {
      emitter.emit('show-toast', {
        severity: 'error',
        summary: '请求频繁',
        detail: '登录操作过于频繁，请稍后再试',
        life: 3000,
      })
    } else {
      emitter.emit('show-toast', {
        severity: 'error',
        summary: '登录失败',
        detail: errorResponse?.data?.message || '用户名或密码错误',
        life: 3000,
      })
    }
  } finally {
    isLogining.value = false
  }
}

// 前往注册页面
const goToRegister = () => {
  showLoginDialog.value = false
  openRegisterDialog()
}
//#endregion

//#region 注册相关
// 对话框控制
const showRegisterDialog = ref(false)
const activeStep = ref(1)
const registerSubmitted = ref(false)
const isRegistering = ref(false)
const emailCodeCountdown = ref(0)
const emailCodeSending = ref(false)

// 发送邮件的验证码显示和获取
const captchaCodeImageBase64 = ref('')
const refreshCaptchaCode = async () => {
  try {
    registerForm.value.captchaCode = ''
    registerForm.value.captchaId = ''
    const captcha = await getData<{ imageBase64: string; id: string }>('/auth/image-captcha/')
    captchaCodeImageBase64.value = 'data:image/png;base64,' + captcha.imageBase64
    registerForm.value.captchaId = captcha.id
  } catch (error: unknown) {
    interface ErrorResponse {
      status?: number
      data?: unknown
    }
    const errorResponse =
      error && typeof error === 'object' && 'response' in error
        ? (error.response as ErrorResponse)
        : undefined
    if (errorResponse && errorResponse.status === 429) {
      emitter.emit('show-toast', {
        severity: 'error',
        summary: '请求频繁',
        detail: '刷新验证码操作过于频繁，请稍后再试',
        life: 3000,
      })
    } else {
      emitter.emit('show-toast', {
        severity: 'error',
        summary: '获取验证码失败',
        detail: '请稍后再试',
        life: 3000,
      })
      console.error('获取验证码失败', error)
    }
  }
}

// 注册表单
const registerForm = ref({
  nickname: '',
  username: '',
  password: '',
  confirmPassword: '',
  email: '',
  captchaId: '',
  captchaCode: '',
  emailCode: '',
})

// 用户名由 4–30 位字母或数字组成
const usernameRegex = /^[a-zA-Z0-9]{4,30}$/
const isValidUsername = computed(() => {
  if (!registerForm.value.username) return false
  return usernameRegex.test(registerForm.value.username)
})

// 密码强度正则验证 (8-12位，包含大小写字母、数字和特殊字符)
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[.!@#$%^&*()]).{8,12}$/
const isValidPassword = computed(() => {
  if (!registerForm.value.password) return false
  return passwordRegex.test(registerForm.value.password)
})

// 表单总体验证
const registerNicknameError = computed(() => !registerForm.value.nickname.trim())
const registerUsernameError = computed(() => !registerForm.value.username)
const registerUsernameFormatError = computed(
  () => !!registerForm.value.username && !isValidUsername.value,
)
const registerPasswordError = computed(() => !registerForm.value.password)
const registerPasswordFormatError = computed(
  () => !!registerForm.value.password && !isValidPassword.value,
)
const registerPasswordConfirmError = computed(() => !registerForm.value.confirmPassword)
const passwordMatch = computed(
  () => registerForm.value.password === registerForm.value.confirmPassword,
)
const registerEmailError = computed(() => !isValidEmail(registerForm.value.email))
const registerCaptchaError = computed(() => !/^\d{6}$/.test(registerForm.value.captchaCode))
const registerEmailCodeError = computed(() => !/^\d{6}$/.test(registerForm.value.emailCode))

// 邮箱格式验证
const isEmailValid = computed(() => isValidEmail(registerForm.value.email))
function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

// 打开注册对话框
const openRegisterDialog = async () => {
  showLoginDialog.value = false
  showRegisterDialog.value = true
  registerSubmitted.value = false
  activeStep.value = 1

  // 重置表单
  registerForm.value = {
    nickname: '',
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    captchaId: '',
    captchaCode: '',
    emailCode: '',
  }
}

// 第一步验证
const validateStep1 = async (activateCallback: (step: number) => void) => {
  registerSubmitted.value = true

  if (
    registerNicknameError.value ||
    registerUsernameError.value ||
    registerUsernameFormatError.value ||
    registerPasswordError.value ||
    registerPasswordFormatError.value ||
    registerPasswordConfirmError.value ||
    !passwordMatch.value
  ) {
    return
  }

  // 验证通过，前往下一步
  registerSubmitted.value = false
  // 获取验证码
  await refreshCaptchaCode()
  activateCallback(2)
}

// 第二步验证，在这里提交请求并判断是否注册成功
const validateStep2 = async (activateCallback: (step: number) => void) => {
  if (isRegistering.value) return
  registerSubmitted.value = true

  if (registerEmailError.value || registerEmailCodeError.value) {
    return
  }

  try {
    isRegistering.value = true
    await postData('/auth/register/', {
      username: registerForm.value.username,
      password: registerForm.value.password,
      emailAddress: registerForm.value.email,
      emailCaptchaCode: registerForm.value.emailCode,
      nickName: registerForm.value.nickname,
    })
    registerSubmitted.value = false
    activateCallback(3)
  } catch (error: unknown) {
    const errorResponse =
      error && typeof error === 'object' && 'response' in error
        ? (error.response as { data?: { message?: string } })
        : undefined
    emitter.emit('show-toast', {
      severity: 'error',
      summary: '发送失败',
      detail: errorResponse?.data?.message || '注册失败，请稍后再试',
      life: 5000,
    })
  } finally {
    isRegistering.value = false
  }
}

// 获取邮箱验证码
const sendEmailCode = async () => {
  if (!isEmailValid.value || !registerForm.value.captchaCode) {
    return
  }

  emailCodeSending.value = true

  try {
    const result = await postData<{ devCode?: string } | boolean>('/auth/registration-code/', {
      imageCaptchaId: registerForm.value.captchaId,
      imageCaptchaCode: registerForm.value.captchaCode,
      emailAddress: registerForm.value.email,
    })

    await refreshCaptchaCode()

    // 开始倒计时
    emailCodeCountdown.value = 60
    const timer = setInterval(() => {
      emailCodeCountdown.value--
      if (emailCodeCountdown.value <= 0) {
        clearInterval(timer)
      }
    }, 1000)

    const devCode =
      result && typeof result === 'object' && result.devCode ? result.devCode : ''
    if (devCode) {
      registerForm.value.emailCode = devCode
    }

    emitter.emit('show-toast', {
      severity: 'success',
      summary: '验证码已发送',
      detail: devCode ? `开发模式验证码：${devCode}（已自动填入）` : '请查收您的邮箱',
      life: 3000,
    })
  } catch (error: unknown) {
    const errorResponse =
      error && typeof error === 'object' && 'response' in error
        ? (error.response as { data?: { message?: string } })
        : undefined
    emitter.emit('show-toast', {
      severity: 'error',
      summary: '发送失败',
      detail: errorResponse?.data?.message || '验证码发送失败，请稍后再试',
      life: 5000,
    })
    await refreshCaptchaCode()
  } finally {
    emailCodeSending.value = false
  }
}

// 完成注册
const completeRegistration = () => {
  showRegisterDialog.value = false
  openLoginDialog()

  emitter.emit('show-toast', {
    severity: 'success',
    summary: '注册成功',
    detail: '请使用您的账号密码登录',
    life: 3000,
  })
}
//#endregion

//#region 登录后的用户菜单
// 用户菜单项
const userMenuItems = computed(() => [
  { label: '个人中心', icon: 'pi pi-user', command: () => router.push({ name: 'account' }) },
  ...(userStore.isAdmin ? [
    { label: '系统管理', icon: 'pi pi-cog', command: () => router.push({ name: 'system-management' }) },
  ] : []),
  { separator: true },
  { label: '退出登录', icon: 'pi pi-sign-out', command: handleLogout },
])

async function handleLogout() {
  try {
    await postData('/auth/logout/')
  } catch (error) {
    if (!(error && typeof error === 'object' && 'response' in error &&
      (error.response as { status?: number } | undefined)?.status === 401)) {
      emitter.emit('show-toast', { severity: 'error', summary: '退出失败', detail: apiMessage(error), life: 3500 })
      return
    }
  }
  userStore.clearUser()
  emitter.emit('show-toast', { severity: 'success', summary: '已退出登录', life: 3000 })
}

watch(() => route.query.login, (login) => {
  if (login === '1') openLoginDialog()
}, { immediate: true })

onMounted(async () => {
  await userStore.verifySession()
  if (route.query.forbidden === '1') {
    emitter.emit('show-toast', { severity: 'warn', summary: '仅管理员可访问', life: 3500 })
  }
})
//#endregion
</script>

<style scoped>
.earth-container {
  position: relative;
  width: 2.5rem;
  height: 2.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

:deep(.p-toolbar) {
  border-radius: 19px !important;
  overflow: hidden;
  min-height: auto !important; /* 移除最小高度限制 */
  padding-top: 0.25rem !important; /* 减小内部上下内边距 */
  padding-bottom: 0.25rem !important;
  background-color: rgba(254, 255, 255, 0.7) !important; /* 半透明背景 */
  backdrop-filter: blur(10px) !important; /* 毛玻璃效果 */
  -webkit-backdrop-filter: blur(10px) !important; /* Safari支持 */
}
.flag-overlap img {
  margin-right: -9px; /* 负边距使图片重叠 */
}

.flag-overlap img:hover {
  position: relative;
  z-index: 1; /* 悬停时将图片置于顶层 */
}

h1 {
  font-weight: 900; /* 超粗体 */
  font-family: 'Noto Sans SC', Inter, sans-serif;
  color: var(--vt-c-black);
  letter-spacing: -0.02em; /* 稍微紧凑的字母间距 */
}

.markdown-body {
  line-height: 1.6;
}

.markdown-body :deep(h1),
.markdown-body :deep(h2),
.markdown-body :deep(h3),
.markdown-body :deep(h4),
.markdown-body :deep(h5),
.markdown-body :deep(h6) {
  margin-top: 1em;
  margin-bottom: 0.5em;
  font-weight: 600;
  color: #111827;
}

.markdown-body :deep(h1) {
  font-size: 1.8em;
}
.markdown-body :deep(h2) {
  font-size: 1.5em;
}
.markdown-body :deep(h3) {
  font-size: 1.3em;
}

.markdown-body :deep(p) {
  margin-bottom: 0.8em;
}

.markdown-body :deep(ul),
.markdown-body :deep(ol) {
  margin-bottom: 0.8em;
  padding-left: 2em;
}

.markdown-body :deep(ul) {
  list-style-type: disc;
}

.markdown-body :deep(ol) {
  list-style-type: decimal;
}

.markdown-body :deep(code) {
  background-color: rgba(0, 0, 0, 0.05);
  padding: 0.2em 0.4em;
  border-radius: 3px;
  font-family: var(--font-family-mono);
}

.markdown-body :deep(pre) {
  background-color: rgba(0, 0, 0, 0.05);
  padding: 1em;
  border-radius: 5px;
  overflow-x: auto;
  margin-bottom: 1em;
}

.markdown-body :deep(pre code) {
  background-color: transparent;
  padding: 0;
  border-radius: 0;
}

.markdown-body :deep(blockquote) {
  margin: 0 0 1em;
  padding: 0 1em;
  color: #6b7280;
  border-left: 0.25em solid #d1d5db;
}

.markdown-body :deep(a) {
  color: #3b82f6;
  text-decoration: none;
}

.markdown-body :deep(a:hover) {
  text-decoration: underline;
}

@keyframes highlight {
  0% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5);
  }
  70% {
    box-shadow: 0 0 0 15px rgba(59, 130, 246, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
}

.highlight-section {
  animation: highlight 1.5s ease-in-out;
}

:deep(.register-dialog .p-dialog-content) {
  padding-bottom: 1.5rem;
}

:deep(.p-password) {
  width: 100%;
}

:deep(.register-dialog .p-stepper-panel) {
  transition: all 0.3s;
}
</style>
