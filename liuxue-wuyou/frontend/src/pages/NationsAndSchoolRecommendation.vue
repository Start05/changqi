<!-- eslint-disable @typescript-eslint/no-explicit-any -->
<template>
  <div
    class="flex flex-col min-h-screen bg-[#F9FAFB] overflow-hidden supports-[overflow:clip]:overflow-clip"
  >
    <!-- 网页整体架构 -->
    <div class="w-full flex justify-center">
      <div class="w-[80%] mx-auto flex gap-8 py-8">
        <!-- 左侧导航栏 -->
        <aside
          class="absolute left-0 top-1/2 -translate-y-1/2 w-16 hover:w-52 transition-all duration-300 group z-20"
        >
          <div class="bg-white rounded-xl shadow-sm p-3 overflow-hidden">
            <nav class="space-y-2">
              <!-- 返回首页选项 -->
              <router-link to="/" custom v-slot="{ navigate, isActive }">
                <button
                  @click="navigate"
                  class="w-full flex items-center px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200"
                  :class="[
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                  ]"
                >
                  <i
                    class="pi pi-home text-xl"
                    :class="isActive ? 'text-primary' : 'text-gray-500'"
                  ></i>
                  <span
                    class="ml-3 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    :class="isActive ? 'text-primary' : 'text-gray-700'"
                  >
                    返回首页
                  </span>
                </button>
              </router-link>
              <router-link
                v-for="(item, index) in navItems"
                :key="index"
                :to="item.path"
                custom
                v-slot="{ navigate, isActive }"
              >
                <button
                  @click="navigate"
                  class="w-full flex items-center px-3 py-3 rounded-lg text-sm font-medium transition-all duration-200"
                  :class="[
                    isActive
                      ? 'bg-primary/10 text-primary'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
                  ]"
                >
                  <i
                    :class="[item.icon, 'text-xl', isActive ? 'text-primary' : 'text-gray-500']"
                  ></i>
                  <span
                    class="ml-3 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    :class="isActive ? 'text-primary' : 'text-gray-700'"
                  >
                    {{ item.name }}
                  </span>
                </button>
              </router-link>
            </nav>
          </div>
        </aside>

        <!-- 主要内容 -->
        <main class="w-full">
          <!-- 推荐引导卡片 -->
          <div class="w-full bg-white rounded-xl shadow-sm p-6 mb-8">
            <div class="text-center mb-8">
              <h1 class="text-3xl font-bold mb-3">留学目的地与院校推荐</h1>
              <p class="text-gray-600 max-w-3xl mx-auto">
                基于您的学业背景、未来规划和个人偏好，我们将为您推荐最合适的留学国家和高校。
                请完成以下信息，获取个性化推荐方案。
              </p>
            </div>

            <Stepper v-model:value="activeStep" class="w-full">
              <StepList>
                <Step v-slot="{ activateCallback, value, a11yAttrs }" asChild :value="1" disabled>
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
                            'border-surface-200 dark:border-surface-700':
                              Number(value) > activeStep,
                          },
                        ]"
                      >
                        <i class="pi pi-user" />
                      </span>
                      <span class="text-xs whitespace-nowrap">基本信息</span>
                    </button>
                    <Divider />
                  </div>
                </Step>

                <Step v-slot="{ activateCallback, value, a11yAttrs }" asChild :value="2" disabled>
                  <div class="flex flex-row flex-auto gap-2 pl-2" v-bind="a11yAttrs.root">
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
                            'border-surface-200 dark:border-surface-700':
                              Number(value) > activeStep,
                          },
                        ]"
                      >
                        <i class="pi pi-sliders-h" />
                      </span>
                      <span class="text-xs">详细</span>
                    </button>
                    <Divider />
                  </div>
                </Step>

                <Step v-slot="{ activateCallback, value, a11yAttrs }" asChild :value="3" disabled>
                  <div class="flex flex-row pl-2" v-bind="a11yAttrs.root">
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
                            'border-surface-200 dark:border-surface-700':
                              Number(value) > activeStep,
                          },
                        ]"
                      >
                        <i class="pi pi-map" />
                      </span>
                      <span class="text-xs whitespace-nowrap">国家推荐</span>
                    </button>
                  </div>
                </Step>
              </StepList>

              <StepPanels>
                <!-- 步骤1：基本信息 -->
                <StepPanel v-slot="{ activateCallback }" :value="1">
                  <div class="flex flex-col gap-6 py-6" style="min-height: 400px">
                    <div class="text-center mb-4">
                      <h2 class="text-xl font-semibold mb-1">基本信息</h2>
                      <p class="text-gray-500 text-sm">这些信息将帮助我们为您提供准确的留学推荐</p>
                    </div>

                    <div class="max-w-3xl mx-auto w-full">
                      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <!-- 年龄 - 使用FloatLabel -->
                        <div class="w-full">
                          <FloatLabel variant="on">
                            <InputNumber
                              id="age"
                              v-model="formData.age"
                              class="w-full rounded-lg"
                              showButtons
                              :min="12"
                              :max="60"
                            />
                            <label for="age">年龄 *</label>
                          </FloatLabel>
                          <small class="text-gray-500">请输入您的实际年龄</small>
                        </div>

                        <div class="w-full">
                          <FloatLabel variant="on">
                            <InputText
                              id="major"
                              v-model="formData.currentMajor"
                              class="w-full rounded-lg"
                            />
                            <label for="major">当前专业 *</label>
                          </FloatLabel>
                          <small class="text-gray-500">如"计算机科学与技术"、"工商管理"等</small>
                        </div>

                        <div class="w-full">
                          <FloatLabel variant="on">
                            <Dropdown
                              id="education"
                              v-model="formData.currentEducation"
                              :options="educationOptions"
                              class="w-full rounded-lg"
                              optionLabel="label"
                              optionValue="value"
                              placeholder="选择当前教育背景"
                            />
                            <label for="education">当前教育背景 *</label>
                          </FloatLabel>
                          <small class="text-gray-500">您当前的学历</small>
                        </div>

                        <div class="w-full">
                          <FloatLabel variant="on">
                            <Dropdown
                              id="targetEducation"
                              v-model="formData.targetEducation"
                              :options="filteredTargetEducationOptions"
                              class="w-full rounded-lg"
                              optionLabel="label"
                              optionValue="value"
                              placeholder="选择目标学历"
                            />
                            <label for="targetEducation">目标学历 *</label>
                          </FloatLabel>
                          <small class="text-gray-500"
                            >您希望申请的学历层次(根据当前学历筛选可用的目标学历)</small
                          >
                        </div>
                      </div>

                      <!-- 表单底部装饰线 -->
                      <div
                        class="w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-6"
                      ></div>
                    </div>
                  </div>

                  <div class="flex justify-end pt-4">
                    <Button
                      label="下一步"
                      icon="pi pi-arrow-right"
                      iconPos="right"
                      class="px-5 shadow-sm hover:shadow-md transition-all rounded-lg"
                      @click="validateAndProceedStep1(activateCallback)"
                    />
                  </div>
                </StepPanel>

                <!-- 步骤2：偏好设置 -->
                <StepPanel v-slot="{ activateCallback }" :value="2">
                  <div class="flex flex-col gap-6 py-4" style="min-height: 400px">
                    <!-- 思考中状态和动画 -->
                    <div
                      v-if="isThinking"
                      class="flex flex-col items-center justify-center h-full py-12"
                    >
                      <div class="w-24 h-24 mb-6">
                        <HandThinking />
                      </div>
                      <h3 class="text-xl font-semibold mb-2 flex items-center gap-2">
                        正在为您分析最佳留学目的地
                        <span class="font-mono bg-gray-100 px-2 py-1 rounded text-base"
                          >{{ thinkingDuration }}s</span
                        >
                      </h3>
                      <p class="text-gray-500 mb-4">使用 V4.1 Flash · {{ modelTypeStyle.name }}分析</p>

                      <div class="mt-6 max-w-md text-center">
                        <div
                          class="border-l-4 p-4 rounded shadow-sm"
                          :style="`border-color: ${modelTypeStyle.color}; background-color: ${modelTypeStyle.color}15`"
                        >
                          <div class="flex">
                            <div class="ml-3">
                              <p class="text-sm text-gray-700">
                                {{ modelTypeMessages[formData.modelType] }}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <template v-else>
                      <div class="text-center mb-2">
                        <h2 class="text-xl font-semibold mb-1">详细偏好</h2>
                        <p class="text-gray-500 text-sm">
                          完善以下选填信息可以帮助我们提供更精准的推荐，如果觉得涉及隐私，可以留空或随意填写
                        </p>
                      </div>

                      <div class="max-w-3xl mx-auto w-full">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <!-- 语言偏好 -->
                        <div class="w-full">
                          <span class="block mb-2 text-gray-700">语言偏好</span>
                          <MultiSelect
                            v-model="formData.languagePreferences"
                            :options="languageOptions"
                            placeholder="选择您偏好的语言"
                            class="w-full"
                            display="chip"
                          />
                        </div>

                        <div class="w-full">
                          <span class="block mb-2 text-gray-700">意向专业</span>
                          <Chips
                            v-model="formData.targetMajors"
                            placeholder="输入专业名称并按回车添加"
                            class="w-full"
                            :max="6"
                            :allowDuplicate="false"
                          />
                          <small class="text-gray-500"
                            >请输入您感兴趣的专业，按回车键添加，最多6个</small
                          >
                        </div>

                        <!-- 预算范围 -->
                        <div class="w-full">
                          <span class="block mb-2 text-gray-700">总预算范围（单位人民币¥）</span>
                          <Slider
                            v-model="formData.budgetRange"
                            range
                            class="mt-5"
                            :min="100000"
                            :max="2000000"
                            :step="50000"
                          />
                          <div class="flex justify-between mt-2">
                            <span class="text-sm"
                              >¥{{ formData.budgetRange[0].toLocaleString() }}</span
                            >
                            <span class="text-sm"
                              >¥{{ formData.budgetRange[1].toLocaleString() }}</span
                            >
                          </div>
                        </div>

                        <!-- 学制长度 -->
                        <div class="w-full">
                          <span class="block mb-2 text-gray-700">期望学制长度（月）</span>
                          <Slider
                            v-model="formData.durationRange"
                            range
                            class="mt-5"
                            :min="12"
                            :max="60"
                            :step="6"
                          />
                          <div class="flex justify-between mt-2">
                            <span class="text-sm">{{ formData.durationRange[0] }} 个月</span>
                            <span class="text-sm">{{ formData.durationRange[1] }} 个月</span>
                          </div>
                        </div>

                        <!-- 毕业规划 -->
                        <div class="w-full">
                          <span class="block mb-2 text-gray-700">毕业规划</span>
                          <Dropdown
                            v-model="formData.graduationPlan"
                            :options="graduationPlanOptions"
                            optionLabel="name"
                            optionValue="value"
                            placeholder="选择您的毕业规划"
                            class="w-full"
                          />
                        </div>

                        <!-- 选择模型 -->
                        <div class="w-full">
                          <span class="block mb-2 text-gray-700">选择分析深度</span>
                          <Dropdown
                            v-model="formData.modelType"
                            :options="modelOptions"
                            optionLabel="name"
                            optionValue="value"
                            placeholder="选择分析深度"
                            class="w-full"
                            :pt="{
                              root: { style: { borderColor: modelTypeStyle.color } },
                            }"
                          />
                          <small class="text-gray-500"
                            >推荐由 V4.1 Flash 大模型生成，分析越深入，等待时间越久</small
                          >
                        </div>

                        <!-- 附加信息 -->
                        <div class="w-full md:col-span-2">
                          <span class="block mb-2 text-gray-700">附加信息</span>
                          <span
                            :class="[
                              'text-xs',
                              additionalInfoLength > 180
                                ? additionalInfoLength > 200
                                  ? 'text-red-500'
                                  : 'text-orange-500'
                                : 'text-gray-500',
                            ]"
                          >
                            {{ additionalInfoLength }}/200 字
                          </span>
                          <Textarea
                            v-model="formData.additionalInfo"
                            rows="3"
                            placeholder="请输入其他可能帮助我们为您提供更精准推荐的任意关于您的信息"
                            class="w-full"
                            :maxlength="200"
                          />
                        </div>
                        </div>
                      </div>
                    </template>
                  </div>

                  <div class="flex justify-between pt-4">
                    <Button
                      label="上一步"
                      icon="pi pi-arrow-left"
                      outlined
                      :disabled="isThinking"
                      @click="activateCallback(1)"
                    />
                    <Button
                      v-if="!isThinking"
                      label="获取推荐"
                      :icon="modelTypeStyle.icon"
                      iconPos="right"
                      @click="getRecommendations"
                      :style="{
                        backgroundColor: modelTypeStyle.color,
                        borderColor: modelTypeStyle.color,
                      }"
                    />
                    <Button
                      v-else
                      label="分析中..."
                      icon="pi pi-spin pi-spinner"
                      disabled
                      class="opacity-80"
                      :style="{
                        backgroundColor: modelTypeStyle.color,
                        borderColor: modelTypeStyle.color,
                      }"
                    />
                  </div>
                </StepPanel>

                <!-- 步骤3：国家/地区推荐结果 -->
                <StepPanel v-slot="{ activateCallback }" :value="3">
                  <div
                    class="flex flex-col gap-6 py-4"
                    style="min-height: 600px; position: relative"
                  >
                    <div class="text-center mb-4">
                      <h2 class="text-xl font-semibold mb-1">您的个性化留学推荐</h2>
                      <p class="text-gray-500 text-sm">
                        基于您提供的信息，以下是我们为您精心挑选的留学目的地和院校。点击地球上的国家查看详情。
                      </p>
                    </div>

                    <!-- 地球和国家详情的弹性容器 -->
                    <div class="flex transition-all duration-500 gap-4 h-[500px] overflow-hidden">
                      <!-- 地球容器 -->
                      <div
                        :class="[
                          'transition-all duration-500',
                          selectedCountry ? 'w-2/3' : 'w-full',
                        ]"
                      >
                        <div
                          id="globeContainer"
                          class="w-full rounded-lg overflow-hidden flex items-center justify-center"
                          style="height: 500px"
                        ></div>
                      </div>

                      <!-- 国家详情面板 -->
                      <div
                        v-if="selectedCountry"
                        class="w-1/3 bg-white rounded-xl shadow-xl border border-gray-200 transition-all duration-500 flex-shrink-0 flex flex-col overflow-hidden"
                        style="max-height: 500px; height: 500px"
                      >
                        <!-- 优化头部设计 -->
                        <div
                          class="flex items-center justify-between p-5 border-b border-gray-100 flex-shrink-0"
                          :style="`background: linear-gradient(to right, rgba(255,255,255,0.9), white), linear-gradient(to right, ${selectedCountry.color}22, white)`"
                        >
                          <div class="flex items-center gap-3">
                            <!-- 国旗占位符，等待未来替换为SVG -->
                            <div
                              class="w-10 h-10 rounded-md bg-gray-100 flex items-center justify-center overflow-hidden border border-gray-200"
                              :style="`border-left: 3px solid ${selectedCountry.color}`"
                            >
                              <img
                                v-if="getCountryFlag(selectedCountry)"
                                :src="getCountryFlag(selectedCountry)"
                                class="w-full h-full object-cover"
                                alt="国旗"
                              />
                              <div v-else class="text-sm text-gray-400">国旗</div>
                            </div>

                            <div class="flex flex-col">
                              <div class="flex items-center">
                                <h3 class="text-xl font-bold text-gray-800 mr-2">
                                  {{ selectedCountry.name }}
                                </h3>
                                <!-- 内嵌匹配度标签 -->
                                <span
                                  class="text-xs font-medium px-2 py-1 rounded-full"
                                  :style="`background-color: ${selectedCountry.color}20; color: ${selectedCountry.color}`"
                                >
                                  匹配度 {{ selectedCountry.matchScore }}%
                                </span>
                              </div>
                            </div>
                          </div>
                          <Button
                            icon="pi pi-times"
                            class="p-button-rounded p-button-text hover:bg-gray-100"
                            @click="selectedCountry = null"
                            aria-label="关闭"
                          />
                        </div>

                        <!-- 滚动内容区 - 推荐理由 -->
                        <div
                          class="overflow-y-auto flex-1 -mt-5 px-5 country-scroll-container relative"
                        >
                          <div class="mb-3">
                            <h4
                              class="font-semibold text-gray-700 flex items-center sticky top-0 bg-white py-3 z-10 border-b border-gray-100"
                            >
                              <i class="pi pi-lightbulb text-primary mr-2"></i>
                              推荐理由
                            </h4>

                            <div class="relative pt-3 pl-4 pr-2">
                              <!-- 左侧装饰线 -->
                              <div
                                class="absolute left-0 top-3 bottom-0 w-1 rounded-full"
                                :style="`background-color: ${selectedCountry.color}40`"
                              ></div>

                              <p class="text-gray-600 leading-relaxed text-sm">
                                {{ selectedCountry.reason }}
                              </p>
                            </div>
                          </div>

                          <!-- 下滑提示 -->
                          <div
                            class="absolute bottom-2 left-1/2 transform -translate-x-1/2 opacity-70 scroll-hint animate-pulse"
                          >
                            <i class="pi pi-chevron-down text-primary"></i>
                          </div>
                        </div>

                        <!-- 底部固定区域 - 增强按钮 -->
                        <div class="p-4 pt-3 border-t border-gray-200 bg-gray-50 flex-shrink-0">
                          <div class="space-y-3">
                            <Button
                              label="获取推荐院校"
                              icon="pi pi-list"
                              :style="`background-color: ${selectedCountry.color}; border-color: ${selectedCountry.color}`"
                              class="w-full shadow-sm hover:shadow transition-all"
                              iconPos="right"
                              @click="getSchoolRecommendations(selectedCountry)"
                            />
                            <Button
                              label="设为期望目的地"
                              icon="pi pi-heart-fill"
                              outlined
                              class="w-full border-2 hover:bg-gray-50"
                              :style="`color: ${selectedCountry.color}; border-color: ${selectedCountry.color}`"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div class="flex justify-between pt-4">
                    <Button
                      label="返回修改"
                      icon="pi pi-arrow-left"
                      outlined
                      @click="activateCallback(2)"
                    />
                  </div>
                </StepPanel>
              </StepPanels>
            </Stepper>
          </div>
        </main>
      </div>
    </div>
  </div>
  <!-- 院校推荐对话框 -->
  <Dialog
    v-model:visible="showSchoolDialog"
    :header="`${currentCountry?.name || ''} 推荐院校`"
    :style="{ width: '90vw', maxWidth: '950px' }"
    :modal="true"
    :closeOnEscape="true"
    :dismissableMask="true"
  >
    <template v-if="isLoadingSchools">
      <div class="flex flex-col items-center justify-center py-12">
        <ProgressSpinner style="width: 50px; height: 50px" strokeWidth="4" />
        <p class="mt-4 text-gray-500">正在获取院校推荐...</p>
      </div>
    </template>

    <template v-else-if="currentCountry && schoolRecommendations.length">
      <div class="mb-4 p-2 bg-gray-50 rounded-lg flex flex-wrap items-center justify-between gap-3">
        <p class="text-sm text-gray-600">
          以下由模型按你的申请条件生成。备考目标和录取要求以院校官网为准。
        </p>
        <Button
          label="导出 Excel"
          icon="pi pi-file-excel"
          outlined
          size="small"
          :loading="isExportingSchools"
          @click="exportSchools"
        />
      </div>

      <div class="grid grid-cols-1 gap-6">
        <div
          v-for="(school, index) in schoolRecommendations"
          :key="index"
          class="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all"
        >
          <div
            class="p-5 flex flex-col md:flex-row gap-4"
            :style="`border-left: 4px solid ${currentCountry.color}`"
          >
            <!-- 院校基本信息 -->
            <div class="flex-1">
              <div class="flex justify-between mb-3">
                <div>
                  <h3 class="text-xl font-bold text-gray-800 mb-1">{{ school.name }}</h3>
                  <p class="text-sm text-gray-500">{{ school.englishName }}</p>
                </div>
                <span
                  v-if="school.rank"
                  class="px-2 py-1 h-fit text-xs rounded-full font-medium"
                  :style="`background-color: ${currentCountry.color}15; color: ${currentCountry.color}`"
                >
                  全国排名 #{{ school.rank }}
                </span>
              </div>

              <div v-if="school.location || school.programName" class="mb-4">
                <p v-if="school.location" class="text-sm text-gray-700 mb-1">
                  <i class="pi pi-map-marker mr-2 text-gray-400"></i>{{ school.location }}
                </p>
                <p v-if="school.programName" class="text-sm text-gray-700">
                  <i class="pi pi-book mr-2 text-gray-400"></i>{{ school.programName }}
                </p>
              </div>

              <!-- 推荐理由 -->
              <div class="mb-4 relative">
                <h4 class="text-sm font-semibold text-gray-700 flex items-center mb-2">
                  <i class="pi pi-lightbulb text-yellow-500 mr-2"></i>推荐理由
                </h4>
                <p class="text-sm text-gray-600 pl-3 border-l-2 border-gray-200">
                  {{ school.reason }}
                </p>
              </div>
            </div>

            <!-- 申请要求 -->
            <div
              class="md:w-64 flex-shrink-0 border-t md:border-t-0 md:border-l border-gray-100 pl-0 md:pl-5 pt-4 md:pt-0"
            >
              <h4 class="text-sm font-semibold text-gray-700 mb-3">备考目标</h4>

              <div class="space-y-3">
                <!-- GPA要求 -->
                <div>
                  <div class="flex justify-between mb-1">
                    <span class="text-xs text-gray-500">GPA (4.0制)</span>
                    <span class="text-sm font-medium">
                      {{ school.requiredGPA }}
                    </span>
                  </div>
                  <div class="w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      class="h-1.5 rounded-full transition-all"
                      :style="`width: ${(school.requiredGPA / 4.0) * 100}%; background-color: ${currentCountry.color}`"
                    ></div>
                  </div>
                </div>

                <!-- 平均分要求 -->
                <div>
                  <div class="flex justify-between mb-1">
                    <span class="text-xs text-gray-500">加权平均分 (百分制)</span>
                    <span class="text-sm font-medium">
                      {{ school.requiredAvgScore }}
                    </span>
                  </div>
                  <div class="w-full bg-gray-100 rounded-full h-1.5">
                    <div
                      class="h-1.5 rounded-full transition-all"
                      :style="`width: ${school.requiredAvgScore}%; background-color: ${currentCountry.color}`"
                    ></div>
                  </div>
                </div>

                <!-- 申请适配度 -->
                <!-- <div class="mt-4 pt-3 border-t border-gray-100">
                  <div class="flex justify-between items-center">
                    <span class="text-xs text-gray-500">申请适配度</span>
                    <div class="flex items-center gap-1">
                      <i
                        class="pi pi-star-fill"
                        :style="`color: ${getMatchColor(school)}`"
                        v-for="n in getMatchStars(school)"
                        :key="n"
                      ></i>
                      <i
                        class="pi pi-star"
                        style="color: #e5e7eb"
                        v-for="n in 5 - getMatchStars(school)"
                        :key="n + 5"
                      ></i>
                    </div>
                  </div>
                </div> -->
              </div>
            </div>
          </div>

          <!-- 卡片底部操作栏 -->
          <div
            class="bg-gray-50 px-5 py-3 flex justify-between items-center border-t border-gray-200"
          >
            <span class="text-xs text-gray-500">
              <i class="pi pi-info-circle mr-1"></i>
              数据仅供参考，请以官方要求为准
            </span>
            <Button
              label="加入心仪院校"
              icon="pi pi-heart"
              class="p-button-text p-button-sm"
              :loading="savingSchool === school.name"
              :disabled="Boolean(savingSchool) || savedSchools.includes(school.name)"
              @click="saveSchool(school)"
              :style="`color: ${currentCountry.color}`"
            />
          </div>
        </div>
      </div>
    </template>
    <p v-else-if="schoolError" role="alert" class="py-6 text-sm text-red-700">{{ schoolError }}</p>
  </Dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import emitter from '@/utilities/emitter'
import { apiMessage, downloadExcel, postData } from '@/api/apiFactory'
import HandThinking from '@/partials/HandThinking.vue'
//#region 引入旗帜
import auFlag from '../images/flags/1x1/au.svg'
import caFlag from '../images/flags/1x1/ca.svg'
import gbFlag from '../images/flags/1x1/gb.svg'
import usFlag from '../images/flags/1x1/us.svg'
import twFlag from '../images/flags/1x1/tw.svg'
import myFlag from '../images/flags/1x1/my.svg'
import hkFlag from '../images/flags/1x1/hk.svg'
import jpFlag from '../images/flags/1x1/jp.svg'
import krFlag from '../images/flags/1x1/kr.svg'
import sgFlag from '../images/flags/1x1/sg.svg'
import atFlag from '../images/flags/1x1/at.svg'
import beFlag from '../images/flags/1x1/be.svg'
import chFlag from '../images/flags/1x1/ch.svg'
import deFlag from '../images/flags/1x1/de.svg'
import dkFlag from '../images/flags/1x1/dk.svg'
import esFlag from '../images/flags/1x1/es.svg'
import fiFlag from '../images/flags/1x1/fi.svg'
import frFlag from '../images/flags/1x1/fr.svg'
import grFlag from '../images/flags/1x1/gr.svg'
import ieFlag from '../images/flags/1x1/ie.svg'
import itFlag from '../images/flags/1x1/it.svg'
import mnFlag from '../images/flags/1x1/mn.svg'
import mxFlag from '../images/flags/1x1/mx.svg'
import nlFlag from '../images/flags/1x1/nl.svg'
import noFlag from '../images/flags/1x1/no.svg'
import plFlag from '../images/flags/1x1/pl.svg'
import ptFlag from '../images/flags/1x1/pt.svg'
import seFlag from '../images/flags/1x1/se.svg'
import thFlag from '../images/flags/1x1/th.svg'
//#endregion

const activeStep = ref(1)
//#region 地球和第三步相关
import earthFlyLine from 'earth-flyline'
import world from '../map/world.json'
import type { FeatureCollection, Geometry, GeoJsonProperties } from 'geojson'

type EarthChart = ReturnType<typeof earthFlyLine.init>
const geoJson = world as unknown as FeatureCollection<Geometry, GeoJsonProperties>
let earthChart: EarthChart | null = null
const selectedCountry = ref<CountryInfo | null>(null)
// 定义所有主流留学国家的坐标
const countryCoordinates: Record<string, { lon: number; lat: number }> = {
  // 北美
  'United States': { lon: -95.712891, lat: 37.09024 },
  Canada: { lon: -106.346771, lat: 56.130366 },
  Mexico: { lon: -102.552784, lat: 23.634501 }, // 墨西哥

  // 欧洲
  'United Kingdom': { lon: -3.435973, lat: 55.378051 },
  Germany: { lon: 10.451526, lat: 51.165691 },
  France: { lon: 2.213749, lat: 46.227638 },
  Italy: { lon: 12.56738, lat: 41.87194 },
  Spain: { lon: -3.74922, lat: 40.46367 },
  Switzerland: { lon: 8.227512, lat: 46.818188 },
  Netherlands: { lon: 5.291266, lat: 52.132633 },
  Sweden: { lon: 18.643501, lat: 60.128161 },
  Ireland: { lon: -8.24389, lat: 53.41291 },
  Norway: { lon: 8.468946, lat: 60.472024 },
  Finland: { lon: 25.748151, lat: 61.92411 },
  Denmark: { lon: 9.501785, lat: 56.26392 },
  Belgium: { lon: 4.469936, lat: 50.503887 },
  Austria: { lon: 14.550072, lat: 47.516231 },
  Portugal: { lon: -8.224454, lat: 39.399872 },
  Greece: { lon: 21.824312, lat: 39.074208 },
  Poland: { lon: 19.145136, lat: 51.919438 },
  Ukraine: { lon: 31.165581, lat: 48.379433 },
  Russia: { lon: 105.318756, lat: 61.52401 },

  // 亚洲
  Japan: { lon: 138.252924, lat: 36.204824 },
  Singapore: { lon: 103.819836, lat: 1.352083 },
  'South Korea': { lon: 127.766922, lat: 35.907757 },
  'Hong Kong': { lon: 114.109497, lat: 22.396428 },
  India: { lon: 78.96288, lat: 20.593684 }, // 印度
  Malaysia: { lon: 101.975766, lat: 4.210484 }, // 马来西亚
  Thailand: { lon: 100.992541, lat: 15.870032 }, // 泰国
  Mongolia: { lon: 103.846656, lat: 46.862496 }, // 蒙古
  Taiwan: { lon: 120.960515, lat: 23.69781 }, // 台湾

  // 大洋洲
  Australia: { lon: 133.775136, lat: -25.274398 },
  'New Zealand': { lon: 174.885971, lat: -40.900557 },
}
// 中国坐标作为飞线起点
const chinaCoord = { lon: 104.195397, lat: 35.86166 }

// 推荐国家的静态数据
type CountryInfo = {
  name: string
  flag: string
  matchScore: number
  reason: string
  color: string
  englishName: string
}

type CountryRecommendations = {
  [key: string]: CountryInfo
}

// 处理过后的后端推荐数据
const countryRecommendations: CountryRecommendations = {
  'United States': {
    name: '美国',
    flag: '🇺🇸',
    matchScore: 96,
    reason:
      '教育资源丰富，拥有世界一流大学。专业选择多样，学术研究领先。就业机会广阔，薪资水平全球领先。多元文化环境，利于国际视野拓展。',
    color: '#3B82F6', // 蓝色
    englishName: 'United States',
  },
  Japan: {
    name: '日本',
    flag: '🇯🇵',
    matchScore: 92,
    reason:
      '亚洲顶尖教育水平，学术氛围浓厚。地理位置近，文化相近易于适应。留学费用相对欧美国家较低。安全指数高，社会秩序良好。',
    color: '#EF4444', // 红色
    englishName: 'Japan',
  },
  Australia: {
    name: '澳大利亚',
    flag: '🇦🇺',
    matchScore: 89,
    reason:
      '教育质量高，八大名校全球认可。移民政策友好，毕业后工作机会多。生活质量高，环境宜人。多元文化社会，友好包容。教育质量高，八大名校全球认可。移民政策友好，毕业后工作机会多。生活质量高，环境宜人。多元文化社会，友好包容。教育质量高，八大名校全球认可。移民政策友好，毕业后工作机会多。生活质量高，环境宜人。多元文化社会，友好包容。教育质量高，八大名校全球认可。移民政策友好，毕业后工作机会多。生活质量高，环境宜人。多元文化社会，友好包容。教育质量高，八大名校全球认可。移民政策友好，毕业后工作机会多。生活质量高，环境宜人。多元文化社会，友好包容。教育质量高，八大名校全球认可。教育质量高，八大名校全球认可。教育质量高，八大名校全球认可。',
    color: '#10B981', // 绿色
    englishName: 'Australia',
  },
}

// 监听step，当到了第三步才开始加载地球，如果从第三步回退则释放地球
watch(
  () => activeStep.value,
  (newStep, oldStep) => {
    if (newStep === 3) {
      setTimeout(() => {
        initEarthGlobe()
      }, 300)
    } else if (oldStep === 3 && newStep === 2) {
      selectedCountry.value = null
      if (earthChart) {
        earthChart.destroy()
      }
    }
  },
)

// 初始化地球方法，包含国家点击事件
function initEarthGlobe() {
  if (earthChart) {
    earthChart.destroy()
  }

  // 注册地图
  try {
    earthFlyLine.registerMap('world', geoJson)
  } catch (e) {
    console.error('注册地图失败', e)
  }

  // 获取DOM容器
  const dom = document.getElementById('globeContainer')
  if (!dom) {
    console.error('找不到地球容器')
    return
  }

  // 初始化地球
  try {
    earthChart = earthFlyLine.init({
      dom,
      map: 'world',
      autoRotate: true,
      light: 'AmbientLight',
      config: {
        bgStyle: {
          color: '#040D21',
          opacity: 1,
        },
        mapStyle: {
          areaColor: '#2e3564', //区域颜色
          lineColor: '#797eff', //边界线颜色
        },
        flyLineStyle: {
          duration: 2000, // 一个完成动画所需时间(单位毫秒)，值越小动画速度越快
          delay: 0, //延迟执行时间默认
          repeat: Infinity, //循环次数 无限循环
        },
        earth: {
          color: '#13162c',
          material: 'MeshPhongMaterial', //材质类型
          dragConfig: {
            rotationSpeed: 1, //和鼠标的交互速度
            inertiaFactor: 0.25, //惯性系数 0-1之间 0 为无惯性
            disableX: false, //是否禁用x轴旋转
            disableY: false, //是否禁用y轴旋转
          },
        },
        textMark: {
          style: {
            color: '#fff',
            fontSize: 20,
          },
          data: [
            {
              text: '⭐中国',
              position: {
                lon: 104.195397,
                lat: 35.86166,
              },
              style: {
                fontSize: 55,
                color: 'red',
              },
            },
          ],
        },
      },
      helper: false,
    })

    earthChart.on('click', (event, params) => {
      if (params && params.userData && params.userData.type === 'country') {
        const countryName = params.userData.name
        // 检查点击的是否是我们预设的国家之一
        // 动态检查点击的国家是否在推荐国家列表中
        if (countryName in countryRecommendations) {
          selectedCountry.value = countryRecommendations[countryName]
          console.log(`显示国家详情: ${countryRecommendations[countryName].name}`)
        } else {
          console.log(`点击了非推荐国家: ${countryName}`)
        }
      }
    })

    earthChart.mainContainer.rotateY(2.8)
    earthChart.mainContainer.rotateX(-0.4)

    updateFlyLines()
    console.log('地球初始化成功')
  } catch (e) {
    console.error('地球初始化失败', e)
  }
}

// 更新地球飞线
function updateFlyLines() {
  if (!earthChart) return

  // 清除所有现有飞线
  try {
    earthChart.remove('flyLine', 'removeAll')
  } catch (e) {
    console.error('清除飞线失败:', e)
  }

  // 检查是否有推荐国家
  if (Object.keys(countryRecommendations).length === 0) {
    console.log('无推荐国家数据，不添加飞线')
    return
  }

  // 为每个推荐的国家添加一条从中国出发的飞线
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const flyLines: any[] = []

  for (const countryName in countryRecommendations) {
    // 检查该国家是否在我们的坐标列表中
    if (countryCoordinates[countryName]) {
      const countryInfo = countryRecommendations[countryName]

      flyLines.push({
        from: {
          ...chinaCoord,
          style: {
            color: countryInfo.color,
            duration: 2000,
            delay: 0,
            repeat: Infinity,
            size: 5,
          },
        },
        to: {
          ...countryCoordinates[countryName],
          style: {
            color: countryInfo.color,
            duration: 2000,
            delay: 0,
            repeat: Infinity,
            size: 1,
          },
        },
        style: {
          pathStyle: {
            color: countryInfo.color,
            opacity: 0.6,
          },
          flyLineStyle: {
            color: countryInfo.color,
            duration: 2000,
            delay: 0,
            repeat: Infinity,
          },
        },
      })

      console.log(`添加飞线: 中国 -> ${countryName} (${countryInfo.name})`)
    }
  }

  // 将所有飞线一次性添加到地球上
  if (flyLines.length > 0) {
    earthChart.addData('flyLine', flyLines)
    console.log(`成功添加 ${flyLines.length} 条推荐国家飞线`)
  }
}

declare global {
  interface Element {
    scrollTimeout?: number
  }
}
// 添加滚动状态类
function addScrollClassListener() {
  const container = document.querySelector('.country-scroll-container')
  if (!container) return

  container.addEventListener('scroll', function () {
    container.classList.add('scrolling')

    // 滚动停止一段时间后移除类
    clearTimeout(container.scrollTimeout)
    container.scrollTimeout = setTimeout(() => {
      // 检查滚动位置，如果接近底部则不恢复提示
      const scrollHeight = container.scrollHeight
      const scrollTop = container.scrollTop
      const clientHeight = container.clientHeight

      if (scrollTop + clientHeight < scrollHeight * 0.8) {
        container.classList.remove('scrolling')
      }
    }, 1000)
  })
}

// 在selectedCountry变化时调用
watch(selectedCountry, () => {
  nextTick(addScrollClassListener)
})
//#endregion

// 表单数据
const formData = ref({
  age: 22,
  currentEducation: 1, // 默认本科
  targetEducation: 1, // 默认硕士
  currentMajor: '',
  languagePreferences: [],
  targetMajors: [],
  budgetRange: [100000, 2000000], // 人民币范围
  durationRange: [12, 60], // 学制月份范围
  graduationPlan: null,
  additionalInfo: '',
  modelType: 0, // 默认使用快速分析
})

const navItems = [
  {
    name: '目的地和院校推荐',
    shortName: '目的地推荐',
    icon: 'pi pi-map-marker',
    path: '/nations-recommendation',
  },
  {
    name: '绩点管理',
    icon: 'pi pi-chart-bar',
    path: '/gpa-management',
  },
  {
    name: '智能规划',
    icon: 'pi pi-calendar',
    path: '/intelligent-planning',
  },
]

//#region 第一步
// 第一步的表单选项
const educationOptions = [
  { label: '专科', value: 0 },
  { label: '本科', value: 1 },
  { label: '硕士', value: 2 },
]

const targetEducationOptions = [
  { label: '本科', value: 0 },
  { label: '硕士', value: 1 },
  { label: '博士', value: 2 },
]

// 根据当前学历筛选可用的目标学历
const filteredTargetEducationOptions = computed(() => {
  const currentEdu = formData.value.currentEducation

  if (currentEdu === 0) {
    // 专科
    return targetEducationOptions.filter((item) => item.value === 0 || item.value === 1)
  } else if (currentEdu === 1) {
    // 本科
    return targetEducationOptions.filter((item) => item.value === 1)
  } else if (currentEdu === 2) {
    // 硕士
    return targetEducationOptions.filter((item) => item.value === 1 || item.value === 2)
  }

  return targetEducationOptions
})

// 监听当前学历变化，自动调整目标学历
watch(
  () => formData.value.currentEducation,
  () => {
    // 获取当前可选的目标学历值列表
    const availableValues = filteredTargetEducationOptions.value.map((item) => item.value)

    // 检查当前选择的目标学历是否在可选范围内
    if (!availableValues.includes(formData.value.targetEducation)) {
      // 如果不在范围内，重置为第一个可选项
      formData.value.targetEducation = availableValues[0]
    }
  },
)

// 验证步骤1表单字段
function validateStep1Form() {
  const result: {
    valid: boolean
    missingFields: string[]
  } = {
    valid: true,
    missingFields: [],
  }

  // 验证年龄
  if (formData.value.age === null || formData.value.age === undefined) {
    result.valid = false
    result.missingFields.push('年龄')
  }

  // 验证当前专业
  if (!formData.value.currentMajor || formData.value.currentMajor.trim() === '') {
    result.valid = false
    result.missingFields.push('当前专业')
  }

  // 验证当前教育背景
  if (formData.value.currentEducation === null || formData.value.currentEducation === undefined) {
    result.valid = false
    result.missingFields.push('当前教育背景')
  }

  // 验证目标学历
  if (formData.value.targetEducation === null || formData.value.targetEducation === undefined) {
    result.valid = false
    result.missingFields.push('目标学历')
  }

  return result
}

// 验证并进入下一步
function validateAndProceedStep1(activateCallback: (step: number) => void) {
  const validation = validateStep1Form()

  if (validation.valid) {
    // 验证通过，进入下一步
    activateCallback(2)
  } else {
    // 验证失败，发送Toast通知
    emitter.emit('show-toast', {
      severity: 'error',
      summary: '无法进行下一步',
      detail: `您必须填写${validation.missingFields.join('、')}后才可以进行下一步`,
      life: 5000,
    })
  }
}
//#endregion

//#region 第二步 发送请求也在这里
// 定义请求接口格式
interface RecommendationRequest {
  modelType: number
  personalInfo: {
    age: number
    currentEducation: number
    targetDegree: number
    currentMajor: string
    languagePreferences?: string[] | null
    desiredMajors?: string[] | null
    minBudget?: number | null
    maxBudget: number
    minDuration?: number | null
    maxDuration: number
    planAfterGraduation?: number | null
    additionalInfo?: string | null
  }
}

// 模型选择选项
const modelOptions = [
  { name: '快速分析（十几秒）', value: 0 },
  { name: '标准分析（约 1 分钟）', value: 1 },
  { name: '深度分析（2 分钟以上）', value: 2 },
]
// 模型类型样式
const modelTypeStyle = computed(() => {
  switch (formData.value.modelType) {
    case 0:
      return {
        color: '#10B981', // 绿色，表示速度快
        icon: 'pi pi-bolt', // 闪电图标
        name: '快速',
      }
    case 1:
      return {
        color: '#3B82F6', // 蓝色，表示平衡
        icon: 'pi pi-sliders-h', // 滑块图标
        name: '标准',
      }
    case 2:
      return {
        color: '#8B5CF6', // 紫色，表示高质量
        icon: 'pi pi-star-fill', // 星星图标
        name: '深度',
      }
    default:
      return {
        color: '#3B82F6', // 默认蓝色
        icon: 'pi pi-search',
        name: '推荐',
      }
  }
})

// 后端国家推荐格式
interface NationRecommendation {
  name: string // 国家名称（中文）
  reason: string // 推荐理由
  degree: number // 匹配度
  englishName: string // 英文名称
}

// API响应接口
interface NationsRecommendationResponse {
  nationRecommendations: NationRecommendation[]
  model: string
}

// 存储API返回的推荐国家
const recommendedNations = ref<NationRecommendation[]>([])
const modelUsed = ref<string>('')

// 表单语言偏好选项
const languageOptions = [
  '英语',
  '法语',
  '德语',
  '日语',
  '韩语',
  '西班牙语',
  '意大利语',
  '葡萄牙语',
  '俄语/乌克兰语',
]
const graduationPlanOptions = [
  { name: '回国发展', value: 0 },
  { name: '移民优先', value: 1 },
  { name: '继续深造', value: 2 },
  { name: '摇摆不定', value: 3 },
]

// 附加信息输入框的字数计数
const additionalInfoLength = computed(() => {
  return formData.value.additionalInfo.length
})

// 思考状态相关的变量
const isThinking = ref(false)
const thinkingDuration = ref(0)
let thinkingTimer: number | null = null

// 不同模型对应的提示信息
const modelTypeMessages: Record<number, string> = {
  0: 'V4.1 Flash 正在快速分析您的偏好，通常十几秒即可完成推荐。',
  1: 'V4.1 Flash 正在做更全面的分析，大约 1 分钟完成，结果会更精准。',
  2: 'V4.1 Flash 正在深入分析您的全部偏好，可能需要 2 分钟以上，结果最完整。',
}

// 开始计时器
const startThinkingTimer = () => {
  thinkingDuration.value = 0
  thinkingTimer = setInterval(() => {
    thinkingDuration.value += 1
  }, 1000)
}

// 停止计时器
const stopThinkingTimer = () => {
  if (thinkingTimer) {
    clearInterval(thinkingTimer)
    thinkingTimer = null
  }
}

// 发送请求获取推荐
const getRecommendations = async () => {
  // 开始思考状态
  isThinking.value = true
  startThinkingTimer()

  // 构建请求体
  const postBody: RecommendationRequest = {
    modelType: formData.value.modelType,
    personalInfo: {
      age: formData.value.age,
      currentEducation: formData.value.currentEducation,
      targetDegree: formData.value.targetEducation,
      currentMajor: formData.value.currentMajor,
      maxBudget: formData.value.budgetRange[1],
      maxDuration: formData.value.durationRange[1],
    },
  }

  // 处理语言偏好 - 只在有值时添加
  if (formData.value.languagePreferences && formData.value.languagePreferences.length > 0) {
    postBody.personalInfo.languagePreferences = formData.value.languagePreferences
  }

  // 处理目标专业 - 只在有值时添加
  if (formData.value.targetMajors && formData.value.targetMajors.length > 0) {
    postBody.personalInfo.desiredMajors = formData.value.targetMajors
  }

  // 处理预算范围的特殊情况 - 只有当最小值和最大值不同时才设置最小值
  const [minBudget, maxBudget] = formData.value.budgetRange
  if (minBudget !== maxBudget) {
    postBody.personalInfo.minBudget = minBudget
  }

  // 处理学制长度的特殊情况 - 只有当最小值和最大值不同时才设置最小值
  const [minDuration, maxDuration] = formData.value.durationRange
  if (minDuration !== maxDuration) {
    postBody.personalInfo.minDuration = minDuration
  }

  // 处理毕业规划 - 只在有值时添加
  if (formData.value.graduationPlan !== null && formData.value.graduationPlan !== undefined) {
    postBody.personalInfo.planAfterGraduation = formData.value.graduationPlan
  }

  // 处理附加信息 - 只在有值且非空白字符时添加
  const trimmedInfo = formData.value.additionalInfo?.trim()
  if (trimmedInfo && trimmedInfo.length > 0) {
    postBody.personalInfo.additionalInfo = trimmedInfo
  }

  try {
    const responseData = await postData<NationsRecommendationResponse>('/ai/nations/', postBody)
    if (
      responseData &&
      responseData.nationRecommendations &&
      Array.isArray(responseData.nationRecommendations) &&
      responseData.nationRecommendations.length > 0
    ) {
      // 保存推荐国家列表
      recommendedNations.value = responseData.nationRecommendations
      // 保存使用的模型信息
      modelUsed.value = responseData.model

      // 清空选中的国家，确保用户看到的是干净的地球视图
      selectedCountry.value = null

      // 清空之前的推荐数据，使用最新的推荐结果替换
      const newRecommendations = processRecommendations(recommendedNations.value)

      // 直接替换为新对象
      Object.keys(countryRecommendations).forEach((key) => delete countryRecommendations[key])
      Object.assign(countryRecommendations, newRecommendations)

      // 结束思考状态
      stopThinkingTimer()
      isThinking.value = false

      // 自动切换到第三步
      activeStep.value = 3

      // 成功提示
      emitter.emit('show-toast', {
        severity: 'success',
        summary: '获取推荐成功',
        detail: `已为您推荐 ${recommendedNations.value.length} 个留学目的地`,
        life: 3000,
      })
    }
  } catch (e) {
    // 结束思考状态
    stopThinkingTimer()
    isThinking.value = false

    emitter.emit('show-toast', {
      severity: 'error',
      summary: '获取推荐失败',
      detail: apiMessage(e, '请稍后再试。'),
      life: 5000,
    })
  }
}

// 将API返回的国家推荐转换为我们需要的国家数据格式
const processRecommendations = (nations: NationRecommendation[]): CountryRecommendations => {
  // 国家对应的颜色映射
  const colorMap: Record<string, string> = {
    // 北美地区
    'United States': '#3B82F6', // 蓝色
    Canada: '#6366F1', // 紫色
    Mexico: '#CA8A04', // 金黄色

    // 欧洲地区
    'United Kingdom': '#F59E0B', // 橙色
    Germany: '#000000', // 黑色
    France: '#EC4899', // 粉色
    Italy: '#DC2626', // 深红色
    Spain: '#F97316', // 橙红色
    Switzerland: '#7C3AED', // 深紫色
    Netherlands: '#0369A1', // 深蓝色
    Sweden: '#0284C7', // 天蓝色
    Ireland: '#16A34A', // 中绿色
    Norway: '#0EA5E9', // 亮蓝色
    Finland: '#38BDF8', // 浅蓝色
    Denmark: '#67E8F9', // 青色
    Belgium: '#4F46E5', // 靛蓝色
    Austria: '#8B5CF6', // 亮紫色
    Portugal: '#A855F7', // 中紫色
    Greece: '#D946EF', // 粉紫色
    Poland: '#E879F9', // 亮粉色
    Ukraine: '#2563EB', // 皇家蓝
    Russia: '#4338CA', // 深蓝紫色

    // 亚洲地区
    Japan: '#EF4444', // 红色
    Singapore: '#F43F5E', // 玫红色
    'South Korea': '#C2410C', // 深橙色
    'Hong Kong': '#A16207', // 深黄色
    India: '#9333EA', // 中紫色
    Malaysia: '#15803D', // 深绿色
    Thailand: '#06B6D4', // 亮青色
    Mongolia: '#A3E635', // 亮绿色
    Taiwan: '#65A30D', // 黄绿色

    // 大洋洲地区
    Australia: '#10B981', // 绿色
    'New Zealand': '#059669', // 深绿色
  }

  // 转换后的结果
  const result: CountryRecommendations = {}

  if (!nations || !Array.isArray(nations)) {
    console.error('无效的nations数据:', nations)
    return result // 返回空对象
  }

  nations.forEach((nation) => {
    if (nation && nation.englishName) {
      result[nation.englishName] = {
        name: nation.name || nation.englishName, // 如果没有中文名就用英文名
        englishName: nation.englishName, // 保存英文名称用于匹配国旗
        flag: '🏳️', // 默认旗帜占位符
        matchScore: nation.degree || 0, // 默认为0
        reason: nation.reason || '暂无推荐理由',
        color: colorMap[nation.englishName] || '#64748B', // 默认深灰色
      }
    }
  })

  return result
}

// 国旗映射
const flagMapping: Record<string, string> = {
  'United States': usFlag,
  Australia: auFlag,
  Canada: caFlag,
  'United Kingdom': gbFlag,
  Japan: jpFlag,
  Singapore: sgFlag,
  'South Korea': krFlag,
  'Hong Kong': hkFlag,
  Taiwan: twFlag,
  Malaysia: myFlag,
  Germany: deFlag,
  France: frFlag,
  Switzerland: chFlag,
  Spain: esFlag,
  Italy: itFlag,
  Austria: atFlag,
  Belgium: beFlag,
  Denmark: dkFlag,
  Finland: fiFlag,
  Greece: grFlag,
  Ireland: ieFlag,
  Netherlands: nlFlag,
  Norway: noFlag,
  Poland: plFlag,
  Portugal: ptFlag,
  Sweden: seFlag,
  Thailand: thFlag,
  Mexico: mxFlag,
  Mongolia: mnFlag,
}

// 获取国家对应的旗帜
function getCountryFlag(country: CountryInfo | null): string | undefined {
  if (!country || !country.englishName) return undefined
  return flagMapping[country.englishName] || undefined
}
//#endregion

//#region 生命周期钩子
onBeforeUnmount(() => {
  // 确保组件卸载时清除定时器
  stopThinkingTimer()
})
//#endregion

// 院校推荐数据结构
interface SchoolRecommendation {
  name: string
  englishName: string
  logo?: string
  reason: string
  requiredGPA: number
  requiredAvgScore: number
  rank?: number
  location?: string
  programName?: string
  websiteUrl?: string
}

const schoolRecommendations = ref<SchoolRecommendation[]>([])
const schoolError = ref('')
const savingSchool = ref('')
const savedSchools = ref<string[]>([])

// 学校推荐对话框控制
const showSchoolDialog = ref(false)
const currentCountry = ref<CountryInfo | null>(null)
const isLoadingSchools = ref(false)
const isExportingSchools = ref(false)

async function getSchoolRecommendations(country: CountryInfo) {
  if (isLoadingSchools.value) return
  currentCountry.value = country
  showSchoolDialog.value = true
  isLoadingSchools.value = true
  schoolError.value = ''
  schoolRecommendations.value = []
  savedSchools.value = []
  try {
    type SchoolResult = { chineseName: string; englishName: string; reason: string; gpa: number; score: number }
    const data = await postData<{ schoolRecommendations: SchoolResult[] }>('/ai/schools/', {
      modelType: formData.value.modelType,
      personalInfo: {
        countryName: country.name,
        currentEducation: formData.value.currentEducation,
        targetDegree: formData.value.targetEducation,
        currentMajor: formData.value.currentMajor,
        desiredMajors: formData.value.targetMajors,
        maxBudget: formData.value.budgetRange[1],
      },
    })
    schoolRecommendations.value = data.schoolRecommendations.map((school) => ({
      name: school.chineseName,
      englishName: school.englishName,
      reason: school.reason,
      requiredGPA: Number(school.gpa.toFixed(2)),
      requiredAvgScore: Number(school.score.toFixed(2)),
    }))
  } catch (error) {
    schoolError.value = apiMessage(error, '院校推荐加载失败。')
  } finally {
    isLoadingSchools.value = false
  }
}

async function exportSchools() {
  if (!currentCountry.value || !schoolRecommendations.value.length || isExportingSchools.value) return
  isExportingSchools.value = true
  try {
    const filename = await downloadExcel(
      '/export/schools/',
      {
        country: currentCountry.value.name,
        schools: schoolRecommendations.value.map((school) => ({
          chineseName: school.name,
          englishName: school.englishName,
          score: school.requiredAvgScore,
          gpa: school.requiredGPA,
          reason: school.reason,
        })),
      },
      currentCountry.value.name + '推荐院校.xlsx',
    )
    emitter.emit('show-toast', {
      severity: 'success',
      summary: '导出成功',
      detail: '已导出 ' + filename,
      life: 3000,
    })
  } catch (cause) {
    emitter.emit('show-toast', {
      severity: 'error',
      summary: '导出失败',
      detail: apiMessage(cause, '导出失败，请稍后重试。'),
      life: 3500,
    })
  } finally {
    isExportingSchools.value = false
  }
}

async function saveSchool(school: SchoolRecommendation) {
  const country = currentCountry.value?.name
  if (savingSchool.value || !country) return
  savingSchool.value = school.name
  try {
    await postData('/preferred-schools/', {
      country,
      university: school.name,
      program: school.programName || formData.value.targetMajors[0] || '',
      requiredGpa: school.requiredGPA,
      requiredScore: school.requiredAvgScore,
    })
    savedSchools.value.push(school.name)
    emitter.emit('show-toast', { severity: 'success', summary: '已加入心仪院校', life: 3000 })
  } catch (error) {
    emitter.emit('show-toast', { severity: 'error', summary: apiMessage(error), life: 3500 })
  } finally {
    savingSchool.value = ''
  }
}
</script>

<style scoped>
/* 左侧导航样式 */
aside {
  transition: all 0.3s ease;
}

aside nav button:hover i {
  transform: translateX(2px);
  transition: transform 0.3s ease;
}

:deep(.p-inputnumber),
:deep(.p-multiselect),
:deep(.p-dropdown),
:deep(.p-inputtext),
:deep(.p-textarea) {
  width: 100%;
}

:deep(.p-float-label) {
  width: 100%;
}

:deep(.p-radiobutton-label) {
  margin-right: 8px;
}

:deep(.p-slider) {
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
}

/* 国家详情面板滚动条样式 */
.country-scroll-container {
  scrollbar-width: thin;
  scrollbar-color: #6366f1 #f1f5f9;
}

.country-scroll-container::-webkit-scrollbar {
  width: 6px;
}

.country-scroll-container::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}

.country-scroll-container::-webkit-scrollbar-thumb {
  background-color: #6366f1;
  border-radius: 4px;
}

/* 滚动提示样式改进版 */

.scroll-hint {
  position: absolute;
  bottom: 10px;
  left: 50%;
  transform: translateX(-50%);
  opacity: 0.7;
  transition: opacity 0.3s;
}

/* 当容器滚动时隐藏提示 */
.country-scroll-container::-webkit-scrollbar-thumb:active ~ .scroll-hint,
.country-scroll-container::-webkit-scrollbar-thumb:hover ~ .scroll-hint {
  opacity: 0 !important;
}

/* 当用户交互时隐藏提示 */
.country-scroll-container:hover .scroll-hint {
  opacity: 0;
}

/* 针对Firefox等其他浏览器 */
.country-scroll-container.scrolling .scroll-hint {
  opacity: 0;
}
/* 固定标题在滚动时保持可见 */
.country-scroll-container h4.sticky {
  background: rgba(255, 255, 255, 0.95);
  z-index: 10;
}
/* 给不同模型类型的下拉框添加不同的聚焦样式 */
:deep(.model-type-0.p-dropdown:focus) {
  box-shadow:
    0 0 0 2px #dcfce7,
    0 0 0 4px #10b981;
  border-color: #10b981;
}

:deep(.model-type-1.p-dropdown:focus) {
  box-shadow:
    0 0 0 2px #dbeafe,
    0 0 0 4px #3b82f6;
  border-color: #3b82f6;
}

:deep(.model-type-2.p-dropdown:focus) {
  box-shadow:
    0 0 0 2px #f3e8ff,
    0 0 0 4px #8b5cf6;
  border-color: #8b5cf6;
}

/* 给获取推荐按钮添加悬停效果 */
:deep(.p-button:not(.p-button-outlined):hover) {
  filter: brightness(1.1);
}
</style>
