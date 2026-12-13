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
          <!-- 绩点管理卡片 -->
          <div class="w-full bg-white rounded-xl shadow-sm p-6 mb-8">
            <div class="text-center mb-8">
              <h1 class="text-3xl font-bold mb-3">GPA 绩点管理</h1>
              <p class="text-gray-600 max-w-3xl mx-auto">
                跟踪您的学术成就，查看您的绩点与目标院校的要求匹配度，并获取提升建议。
              </p>
            </div>

            <!-- Tab面板 -->
            <TabView>
              <!-- 总览面板 -->
              <TabPanel header="总览" value="overview">
                <div class="py-4">
                  <!-- 绩点总览卡片组 -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <!-- 当前绩点卡片 -->
                    <div
                      class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all"
                    >
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-chart-line text-blue-500"></i>
                          当前学术表现
                        </h3>
                      </div>
                      <div class="grid grid-cols-2 gap-4">
                        <div class="p-4 bg-gray-50 rounded-lg border border-gray-100">
                          <div class="text-sm text-gray-500 mb-1">GPA (4.0制)</div>
                          <div class="text-3xl font-bold text-blue-600">{{ currentGpa }}</div>
                        </div>
                        <div class="p-4 bg-gray-50 rounded-lg border border-gray-100">
                          <div class="text-sm text-gray-500 mb-1">加权平均分</div>
                          <div class="text-3xl font-bold text-green-600">{{ currentAvgScore }}</div>
                        </div>
                        <div class="p-4 bg-gray-50 rounded-lg border border-gray-100 col-span-2">
                          <div class="text-sm text-gray-500 mb-1">已完成课程数</div>
                          <div class="text-xl font-bold text-gray-700">
                            {{ completedCourses }} / {{ totalCourses }}
                          </div>
                          <ProgressBar
                            :value="totalCourses ? (completedCourses / totalCourses) * 100 : 0"
                            :showValue="false"
                            class="mt-2"
                          />
                        </div>
                      </div>
                    </div>

                    <!-- 目标绩点卡片 -->
                    <div
                      class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all"
                    >
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-flag text-green-500"></i>
                          目标与要求
                        </h3>
                        <Button
                          icon="pi pi-pencil"
                          text
                          rounded
                          aria-label="编辑目标"
                          @click="editTargetInfo"
                        />
                      </div>
                      <div class="grid grid-cols-2 gap-4">
                        <div class="p-4 bg-gray-50 rounded-lg border border-gray-100">
                          <div class="text-sm text-gray-500 mb-1">目标GPA</div>
                          <div class="text-3xl font-bold text-purple-600">{{ targetGpa }}</div>
                        </div>
                        <div class="p-4 bg-gray-50 rounded-lg border border-gray-100">
                          <div class="text-sm text-gray-500 mb-1">目标平均分</div>
                          <div class="text-3xl font-bold text-indigo-600">{{ targetAvgScore }}</div>
                        </div>
                        <div class="p-4 bg-blue-50 rounded-lg border border-blue-100 col-span-2">
                          <div class="flex justify-between items-center">
                            <div class="text-sm text-blue-700 mb-1">距离目标还需提升</div>
                            <Tag
                              :value="getRequirementStatus.label"
                              :severity="getRequirementStatus.severity"
                              class="text-xs"
                            />
                          </div>
                          <div class="text-xl font-bold text-blue-700">
                            GPA: +{{ (targetGpa - currentGpa).toFixed(2) }} | 平均分: +{{
                              (targetAvgScore - currentAvgScore).toFixed(1)
                            }}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 绩点图表区域 -->
                  <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <!-- 学期GPA极地图 -->
                    <div
                      class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all"
                    >
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-chart-pie text-blue-500"></i>
                          学期GPA分布
                        </h3>
                      </div>
                      <div class="h-64">
                        <Chart
                          type="polarArea"
                          :data="semesterGpaChartData"
                          :options="polarAreaOptions"
                          class="flex-1"
                        />
                      </div>
                    </div>

                    <!-- 拖后腿学科柱状图 -->
                    <div
                      class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all"
                    >
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-chart-bar text-red-500"></i>
                          拖后腿学科
                        </h3>
                      </div>
                      <div class="h-64">
                        <Chart
                          type="bar"
                          :data="lowestScoreCoursesData"
                          :options="barChartOptions"
                          class="flex-1"
                        />
                      </div>
                    </div>
                  </div>

                  <!-- 心仪院校区域 -->
                  <div class="mb-8">
                    <div class="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
                      <div class="flex justify-between items-center mb-4">
                        <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                          <i class="pi pi-map-marker text-red-500"></i>
                          心仪留学去向
                        </h3>
                        <Button
                          icon="pi pi-plus"
                          label="添加心仪院校"
                          text
                          @click="addTargetSchool"
                        />
                      </div>

                      <div v-if="targetSchools.length > 0">
                        <div class="overflow-x-auto">
                          <DataTable
                            :value="targetSchools"
                            dataKey="id" paginator :rows="5" :rowsPerPageOptions="[5, 10, 20]"
                            class="p-datatable-sm"
                            responsiveLayout="scroll"
                          >
                            <Column field="country" header="国家">
                              <template #body="{ data }">
                                <div class="flex items-center gap-2">
                                  <img
                                    :src="getCountryFlag(data.country)"
                                    class="w-5 h-5 rounded-sm"
                                    v-if="getCountryFlag(data.country)"
                                    :alt="data.country"
                                  />
                                  {{ data.country }}
                                </div>
                              </template>
                            </Column>
                            <Column field="university" header="大学名称" />
                            <Column field="program" header="专业方向" />
                            <Column field="requiredGpa" header="要求GPA">
                              <template #body="{ data }">
                                <div
                                  :class="`font-medium ${currentGpa >= data.requiredGpa ? 'text-green-600' : 'text-red-600'}`"
                                >
                                  {{ data.requiredGpa }}
                                </div>
                              </template>
                            </Column>
                            <Column field="requiredScore" header="要求平均分">
                              <template #body="{ data }">
                                <div
                                  :class="`font-medium ${currentAvgScore >= data.requiredScore ? 'text-green-600' : 'text-red-600'}`"
                                >
                                  {{ data.requiredScore }}
                                </div>
                              </template>
                            </Column>
                            <Column header="操作" style="width: 8rem">
                              <template #body="{ data }">
                                <div class="flex gap-2">
                                  <Button
                                    icon="pi pi-pencil"
                                    text
                                    rounded
                                    severity="secondary"
                                    aria-label="编辑"
                                    @click="editTargetSchool(data)"
                                  />
                                  <Button
                                    icon="pi pi-trash"
                                    text
                                    rounded
                                    severity="danger"
                                    aria-label="删除"
                                    @click="deleteTargetSchool(data)"
                                  />
                                </div>
                              </template>
                            </Column>
                          </DataTable>
                        </div>
                      </div>
                      <div v-else class="text-center p-6 bg-gray-50 rounded-lg">
                        <div class="text-gray-500">暂无心仪院校信息</div>
                        <div class="text-sm text-gray-400 mt-2">
                          点击"添加心仪院校"按钮来添加您的目标院校
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- AI 分析建议卡片 -->
                  <div
                    class="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-5 mb-8"
                  >
                    <div class="flex justify-between items-center mb-4">
                      <h3 class="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <i class="pi pi-bolt text-blue-600"></i>
                        AI 绩点分析与提升建议
                      </h3>
                      <div class="flex items-center gap-2">
                        <Button
                          icon="pi pi-file-excel"
                          label="导出 Excel"
                          text
                          :disabled="!aiAnalysis"
                          :loading="isExportingAdvice"
                          @click="exportAdvice"
                        />
                        <Button
                          icon="pi pi-refresh"
                          label="重新分析"
                          text
                          @click="refreshAiAnalysis"
                          :loading="isAnalyzing"
                        />
                      </div>
                    </div>

                    <div v-if="aiAnalysis" class="space-y-4">
                      <div class="bg-white rounded-lg p-4 shadow-sm">
                        <h4 class="font-medium text-indigo-700 mb-2">目前学术水平分析</h4>
                        <p class="text-gray-700">{{ aiAnalysis.currentStatus }}</p>
                      </div>

                      <div class="bg-white rounded-lg p-4 shadow-sm">
                        <h4 class="font-medium text-green-700 mb-2">匹配度与申请策略</h4>
                        <p class="text-gray-700">{{ aiAnalysis.matchAnalysis }}</p>
                      </div>

                      <div class="bg-white rounded-lg p-4 shadow-sm">
                        <h4 class="font-medium text-blue-700 mb-2">提升建议</h4>
                        <ul class="list-disc pl-5 space-y-2 text-gray-700">
                          <li v-for="(tip, index) in aiAnalysis.improvementTips" :key="index">
                            {{ tip }}
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div v-else-if="isAnalyzing" class="py-8 text-center">
                      <i class="pi pi-spin pi-spinner text-2xl text-blue-500 mb-3"></i>
                      <div class="text-blue-700">AI 正在分析您的学术数据，请稍候...</div>
                      <div class="text-blue-400 text-sm mt-2">这可能需要几秒钟时间</div>
                    </div>

                    <div v-else class="py-8 text-center">
                      <div class="text-gray-600">尚未生成AI分析</div>
                      <div class="text-sm text-gray-400 mt-2">
                        点击"重新分析"按钮获取个性化的学术分析和提升建议
                      </div>
                    </div>
                  </div>
                </div>
              </TabPanel>

              <!-- 学期绩点面板 -->
              <TabPanel header="学期绩点" value="semester">
                <div class="p-6">
                  <p v-if="loading" role="status" class="mb-4 text-slate-600">正在加载成绩…</p>
                  <p v-if="loadError" role="alert" class="mb-4 text-red-700">{{ loadError }}</p>
                  <!-- 学期选择与成绩概览 -->
                  <div class="flex flex-wrap justify-between items-center gap-3 mb-6">
                    <div class="flex flex-wrap items-center gap-4">
                      <Dropdown
                        v-model="selectedSemester"
                        :options="semesterOptions"
                        optionLabel="label"
                        placeholder="请选择学期"
                        class="w-56"
                      />

                      <div v-if="selectedSemester" class="text-sm text-gray-500">
                        <span class="font-medium">学期GPA: </span>
                        <span :class="getSemesterGpaClass(selectedSemester.gpa)">{{
                          selectedSemester.gpa.toFixed(2)
                        }}</span>
                      </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-2">
                      <Button label="导出至常启" icon="pi pi-download" outlined :disabled="!totalCourses"
                        title="仅导出每门课的学分和绩点，保存后在常启申请推演中导入" @click="exportChangqi" />
                      <Button label="新增学期" icon="pi pi-plus" outlined @click="editSemester()" />
                      <template v-if="selectedSemester">
                        <Button label="修改学期" text @click="editSemester(selectedSemester)" />
                        <Button label="删除学期" text severity="danger"
                          @click="requestDelete('semesters', selectedSemester.id, '删除学期也会删除它的课程。')" />
                        <Button label="添加课程" icon="pi pi-plus" @click="editCourse()" />
                        <Button label="上传成绩单" icon="pi pi-upload" outlined @click="openUploadDialog" />
                      </template>
                    </div>
                  </div>

                  <!-- 当前学期课程成绩 -->
                  <div
                    v-if="selectedSemester && selectedSemester.courses.length > 0"
                    class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
                  >
                    <DataTable :value="selectedSemester.courses" dataKey="id" paginator :rows="10" :rowsPerPageOptions="[10, 20, 50]" stripedRows>
                      <Column field="name" header="课程名称">
                        <template #body="{ data }">
                          <div class="font-medium">{{ data.name }}</div>
                        </template>
                      </Column>
                      <Column field="credits" header="学分" style="width: 8rem">
                        <template #body="{ data }">
                          <div class="text-center">{{ data.credits }}</div>
                        </template>
                      </Column>
                      <Column field="score" header="分数" style="width: 8rem">
                        <template #body="{ data }">
                          <div class="text-center font-medium" :class="getScoreClass(data.score)">
                            {{ data.score }}
                          </div>
                        </template>
                      </Column>
                      <Column field="gpa" header="绩点" style="width: 8rem">
                        <template #body="{ data }">
                          <div class="text-center font-medium" :class="getGpaClass(data.gpa)">
                            {{ data.gpa.toFixed(1) }}
                          </div>
                        </template>
                      </Column>
                      <Column header="操作" style="width: 9rem">
                        <template #body="{ data }">
                          <div class="flex gap-1">
                            <Button icon="pi pi-pencil" aria-label="编辑课程" text @click="editCourse(data)" />
                            <Button icon="pi pi-trash" aria-label="删除课程" severity="danger" text
                              @click="requestDelete('courses', data.id, '确定删除这门课程？')" />
                          </div>
                        </template>
                      </Column>
                    </DataTable>

                    <!-- 课程雷达图 -->
                    <div class="p-4 border-t border-gray-200">
                      <h3 class="text-lg font-medium text-gray-800 mb-3 flex items-center gap-2">
                        <i class="pi pi-chart-line text-blue-500"></i>
                        课程成绩雷达图
                      </h3>
                      <div class="h-[400px]">
                        <Chart
                          v-if="semesterRadarChartData"
                          type="radar"
                          :data="semesterRadarChartData"
                          :options="radarChartOptions"
                        />
                      </div>
                    </div>

                    <!-- 学期总结 -->
                    <div class="bg-gray-50 p-4 border-t border-gray-200">
                      <div class="flex justify-between items-center">
                        <div>
                          <span class="text-gray-600">总学分：</span>
                          <span class="font-medium">{{
                            getTotalCredits(selectedSemester.courses)
                          }}</span>
                        </div>
                        <div>
                          <span class="text-gray-600">平均分：</span>
                          <span class="font-medium">{{
                            getAvgScore(selectedSemester.courses).toFixed(1)
                          }}</span>
                        </div>
                        <div>
                          <span class="text-gray-600">学期GPA：</span>
                          <span
                            class="font-medium"
                            :class="getSemesterGpaClass(selectedSemester.gpa)"
                          >
                            {{ selectedSemester.gpa.toFixed(2) }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- 空数据状态（大三下学期且没有课程） -->
                  <div
                    v-else-if="selectedSemester"
                    class="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center"
                  >
                    <h3 class="text-lg font-medium text-gray-600 mb-2">当前学期暂无成绩数据</h3>
                    <p class="text-gray-500 mb-6 max-w-md mx-auto">
                      可手动录入课程，或上传成绩单识别后确认添加。
                    </p>
                    <Button icon="pi pi-upload" label="上传成绩单" @click="openUploadDialog" />
                  </div>
                  <!-- 未选择学期状态 -->
                  <div
                    v-else
                    class="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center"
                  >
                    <i class="pi pi-calendar text-3xl text-gray-300 mb-4"></i>
                    <h3 class="text-lg font-medium text-gray-600 mb-2">请选择一个学期</h3>
                    <p class="text-gray-500 max-w-md mx-auto">
                      从下拉菜单中选择一个学期，查看相应的课程成绩数据
                    </p>
                  </div>
                </div>
              </TabPanel>
            </TabView>
          </div>
        </main>
      </div>
    </div>

    <!-- 编辑目标对话框 -->
    <Dialog
      v-model:visible="showTargetDialog"
      modal
      header="编辑目标信息"
      :style="{ width: '450px' }"
    >
      <div class="space-y-4 p-3">
        <div>
          <label for="targetGpa" class="block text-sm font-medium text-gray-700 mb-1"
            >目标GPA (4.0制)</label
          >
          <InputNumber
            id="targetGpa"
            v-model="editingTarget.gpa"
            class="w-full"
            :minFractionDigits="2"
            :maxFractionDigits="2"
            :min="0"
            :max="4"
            mode="decimal"
          />
        </div>

        <div>
          <label for="targetAvgScore" class="block text-sm font-medium text-gray-700 mb-1"
            >目标加权平均分</label
          >
          <InputNumber
            id="targetAvgScore"
            v-model="editingTarget.avgScore"
            class="w-full"
            :minFractionDigits="1"
            :maxFractionDigits="1"
            :min="0"
            :max="100"
          />
        </div>
      </div>

      <template #footer>
        <Button label="取消" icon="pi pi-times" text @click="cancelTargetEdit" />
        <Button label="保存" icon="pi pi-check" :loading="saving" @click="saveTargetInfo" />
      </template>
    </Dialog>

    <!-- 添加/编辑院校对话框 -->
    <Dialog
      v-model:visible="showSchoolDialog"
      modal
      :header="!editingSchool.id ? '添加心仪院校' : '编辑心仪院校'"
      :style="{ width: '500px' }"
    >
      <div class="space-y-4 p-3">
        <div>
          <label for="country" class="block text-sm font-medium text-gray-700 mb-1">留学国家</label>
          <Dropdown
            id="country"
            v-model="editingSchool.country"
            :options="countryOptions"
            class="w-full"
            placeholder="选择国家"
            optionLabel="name"
            optionValue="name"
          >
            <template #value="slotProps">
              <div v-if="slotProps.value" class="flex items-center gap-2">
                <img
                  :src="getCountryFlag(slotProps.value)"
                  class="w-4 h-4 rounded-sm"
                  v-if="getCountryFlag(slotProps.value)"
                  :alt="slotProps.value"
                />
                {{ slotProps.value }}
              </div>
              <span v-else>选择国家</span>
            </template>
            <template #option="slotProps">
              <div class="flex items-center gap-2">
                <img
                  :src="getCountryFlag(slotProps.option.name)"
                  class="w-4 h-4 rounded-sm"
                  v-if="getCountryFlag(slotProps.option.name)"
                  :alt="slotProps.option.name"
                />
                {{ slotProps.option.name }}
              </div>
            </template>
          </Dropdown>
        </div>

        <div>
          <label for="university" class="block text-sm font-medium text-gray-700 mb-1"
            >大学名称</label
          >
          <InputText id="university" v-model="editingSchool.university" class="w-full" />
        </div>

        <div>
          <label for="program" class="block text-sm font-medium text-gray-700 mb-1">专业方向</label>
          <InputText id="program" v-model="editingSchool.program" class="w-full" />
        </div>

        <div>
          <label for="requiredGpa" class="block text-sm font-medium text-gray-700 mb-1"
            >要求GPA (4.0制)</label
          >
          <InputNumber
            id="requiredGpa"
            v-model="editingSchool.requiredGpa"
            class="w-full"
            :minFractionDigits="2"
            :maxFractionDigits="2"
            :min="0"
            :max="4"
            mode="decimal"
          />
        </div>

        <div>
          <label for="requiredScore" class="block text-sm font-medium text-gray-700 mb-1"
            >要求平均分</label
          >
          <InputNumber
            id="requiredScore"
            v-model="editingSchool.requiredScore"
            class="w-full"
            :minFractionDigits="1"
            :maxFractionDigits="1"
            :min="0"
            :max="100"
          />
        </div>
      </div>

      <template #footer>
        <Button label="取消" icon="pi pi-times" text @click="cancelSchoolEdit" />
        <Button label="保存" icon="pi pi-check" :loading="saving" @click="saveTargetSchool" />
      </template>
    </Dialog>

    <!-- 上传成绩单对话框 -->
    <Dialog
      v-model:visible="showUploadDialog"
      modal
      header="上传成绩单"
      :style="{ width: '550px' }"
    >
      <div class="space-y-4 p-3">
        <div
          v-if="!uploadedImage"
          class="bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 p-6 text-center"
        >
          <FileUpload
            mode="basic"
            chooseLabel="选择图片"
            class="p-button-outlined mb-4"
            accept="image/*"
            :maxFileSize="10000000"
            @select="onImageSelect"
            :auto="true"
          />
          <p class="text-gray-500 text-sm">
            支持上传PNG、JPG、JPEG格式的成绩单图片，文件大小不超过10MB
          </p>
        </div>

        <div v-else class="space-y-4">
          <div class="bg-gray-50 rounded-lg border border-gray-200 p-3">
            <img :src="uploadedImage" alt="成绩单预览" class="rounded-lg max-h-64 mx-auto" />
          </div>

          <div class="flex items-center gap-2">
            <i class="pi pi-info-circle text-blue-500"></i>
            <div class="text-sm text-blue-700">
              系统正在识别成绩单，请核对结果后添加到当前学期。
            </div>
          </div>

          <div v-if="isProcessing" class="text-center py-3">
            <i class="pi pi-spin pi-spinner text-xl text-blue-500 mb-2"></i>
            <div class="text-gray-600">正在识别成绩单内容，请稍候...</div>
          </div>

          <div
            v-else-if="recognizedCourses.length > 0"
            class="border border-gray-200 rounded-lg overflow-hidden"
          >
            <DataTable :value="recognizedCourses" stripedRows class="text-sm">
              <Column field="name" header="课程名称"></Column>
              <Column field="credits" header="学分" style="width: 5rem"></Column>
              <Column field="score" header="分数" style="width: 5rem"></Column>
              <Column field="gpa" header="绩点" style="width: 5rem"></Column>
            </DataTable>
          </div>

          <div class="flex justify-between">
            <Button
              icon="pi pi-times"
              label="重新上传"
              class="p-button-text"
              @click="resetUpload"
              :disabled="isProcessing"
            />
            <Button
              icon="pi pi-check"
              label="确认添加"
              severity="success"
              @click="confirmUpload"
              :disabled="isProcessing || recognizedCourses.length === 0" :loading="saving"
            />
          </div>
        </div>
      </div>
    </Dialog>
  </div>
  <Dialog v-model:visible="showSemesterForm" modal :header="semesterDraft.id ? '修改学期' : '新增学期'"
    :style="{ width: 'min(26rem, 92vw)' }">
    <form class="grid gap-3" @submit.prevent="saveSemester">
      <label for="semester-label">学期名称</label>
      <InputText id="semester-label" v-model.trim="semesterDraft.label" maxlength="80" required />
      <Button label="保存学期" type="submit" :loading="saving" />
    </form>
  </Dialog>
  <Dialog v-model:visible="showCourseForm" modal :header="courseDraft.id ? '编辑课程' : '添加课程'"
    :style="{ width: 'min(30rem, 92vw)' }">
    <form class="grid gap-3" @submit.prevent="saveCourse">
      <label for="course-name">课程名称</label>
      <InputText id="course-name" v-model.trim="courseDraft.name" maxlength="120" required />
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div class="grid gap-1">
          <label for="course-credit">学分</label>
          <InputNumber inputId="course-credit" v-model="courseDraft.credits" :min="0.01" :max="100"
            :minFractionDigits="0" :maxFractionDigits="2" />
        </div>
        <div class="grid gap-1">
          <label for="course-score">分数</label>
          <InputNumber inputId="course-score" v-model="courseDraft.score" :min="0" :max="100"
            :maxFractionDigits="2" />
        </div>
        <div class="grid gap-1">
          <label for="course-gpa">绩点</label>
          <InputNumber inputId="course-gpa" v-model="courseDraft.gpa" :min="0" :max="4"
            :maxFractionDigits="2" />
        </div>
      </div>
      <Button label="保存课程" type="submit" :loading="saving" />
    </form>
  </Dialog>
  <Dialog :visible="Boolean(pendingDelete)" modal header="确认删除" :style="{ width: 'min(25rem, 92vw)' }"
    @update:visible="dismissDelete">
    <p>{{ pendingDelete?.message }}</p>
    <template #footer>
      <Button label="取消" severity="secondary" text :disabled="saving" @click="pendingDelete = null" />
      <Button label="删除" severity="danger" :loading="saving" @click="confirmDelete" />
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { api, apiMessage, downloadExcel, getAll, getData, patchData, postData } from '@/api/apiFactory'
import emitter from '@/utilities/emitter'
import Chart from 'primevue/chart'
import type { TooltipItem } from 'chart.js'
// Polar area图表数据
const semesterGpaChartData = computed(() => {
  return {
    labels: semesterOptions.value.map((semester) => semester.label),
    datasets: [
      {
        data: semesterOptions.value.map((semester) => semester.gpa),
        backgroundColor: [
          'rgba(255, 99, 132, 0.5)',
          'rgba(54, 162, 235, 0.5)',
          'rgba(255, 206, 86, 0.5)',
          'rgba(75, 192, 192, 0.5)',
          'rgba(153, 102, 255, 0.5)',
          'rgba(255, 159, 64, 0.5)',
          'rgba(199, 199, 199, 0.5)',
          'rgba(83, 102, 255, 0.5)',
        ],
        borderColor: [
          'rgb(255, 99, 132)',
          'rgb(54, 162, 235)',
          'rgb(255, 206, 86)',
          'rgb(75, 192, 192)',
          'rgb(153, 102, 255)',
          'rgb(255, 159, 64)',
          'rgb(199, 199, 199)',
          'rgb(83, 102, 255)',
        ],
        borderWidth: 1,
      },
    ],
  }
})

// 拖后腿学科图表数据
const lowestScoreCoursesData = computed(() => {
  // 收集所有课程
  const allCourses = semesterOptions.value.flatMap((semester) => semester.courses)
  // 按分数排序并取最低的4门
  const lowestCourses = [...allCourses].sort((a, b) => a.score - b.score).slice(0, 4)

  return {
    labels: lowestCourses.map((course) => course.name),
    datasets: [
      {
        label: '课程分数',
        data: lowestCourses.map((course) => course.score),
        backgroundColor: [
          'rgba(255, 99, 132, 0.7)',
          'rgba(255, 159, 64, 0.7)',
          'rgba(255, 205, 86, 0.7)',
          'rgba(75, 192, 192, 0.7)',
        ],
        borderColor: [
          'rgb(255, 99, 132)',
          'rgb(255, 159, 64)',
          'rgb(255, 205, 86)',
          'rgb(75, 192, 192)',
        ],
        borderWidth: 1,
      },
    ],
  }
})

// 首页选项配置
const polarAreaOptions = ref({
  plugins: {
    legend: {
      display: true,
      position: 'right',
    },
    title: {
      display: true,
      text: '各学期GPA分布',
      font: {
        size: 16,
      },
    },
  },
  scales: {
    r: {
      min: 3.2, // 从3.0开始而不是0
      max: 4.0, // 最大值设为4.0
      ticks: {
        stepSize: 0.1, // 刻度间隔设为0.1
      },
    },
  },
  responsive: true,
  maintainAspectRatio: false,
})

const barChartOptions = ref({
  plugins: {
    legend: {
      display: false,
    },
    title: {
      display: true,
      text: '拖后腿学科（最低分课程）',
      font: {
        size: 16,
      },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      max: 100,
    },
  },
  responsive: true,
  maintainAspectRatio: false,
})

// 生成当前学期雷达图数据
const semesterRadarChartData = computed(() => {
  if (!selectedSemester.value || selectedSemester.value.courses.length === 0) {
    return null
  }

  // 获取所有课程名称和分数
  const courses = selectedSemester.value.courses
  const avgScore = getAvgScore(courses)

  return {
    labels: courses.map((course) => {
      // 截断长课程名称，保持雷达图整洁
      return course.name.length > 15 ? course.name.substring(0, 15) + '...' : course.name
    }),
    datasets: [
      {
        label: '课程成绩',
        data: courses.map((course) => course.score),
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgb(54, 162, 235)',
        pointBackgroundColor: 'rgb(54, 162, 235)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(54, 162, 235)',
        borderWidth: 2,
      },
      {
        label: '平均分',
        data: courses.map(() => avgScore),
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        borderColor: 'rgb(255, 99, 132)',
        pointBackgroundColor: 'rgb(255, 99, 132)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgb(255, 99, 132)',
        borderWidth: 2,
        fill: true,
      },
    ],
  }
})

// 单学期雷达图配置
const radarChartOptions = ref({
  plugins: {
    legend: {
      position: 'top',
    },
    title: {
      display: true,
      text: '课程成绩分布',
      font: {
        size: 16,
      },
    },
    tooltip: {
      callbacks: {
        label: function (context: TooltipItem<'radar'>) {
          return `${context.dataset.label}: ${context.raw}分`
        },
      },
    },
  },
  scales: {
    r: {
      angleLines: {
        display: true,
      },
      suggestedMin: 60,
      suggestedMax: 100,
      ticks: {
        stepSize: 10,
      },
      pointLabels: {
        font: {
          size: 12,
        },
      },
    },
  },
  responsive: true,
  maintainAspectRatio: false,
})

// 导入旗帜图标
import auFlag from '../images/flags/1x1/au.svg'
import caFlag from '../images/flags/1x1/ca.svg'
import gbFlag from '../images/flags/1x1/gb.svg'
import usFlag from '../images/flags/1x1/us.svg'
import jpFlag from '../images/flags/1x1/jp.svg'
import krFlag from '../images/flags/1x1/kr.svg'
import sgFlag from '../images/flags/1x1/sg.svg'
import deFlag from '../images/flags/1x1/de.svg'
import frFlag from '../images/flags/1x1/fr.svg'

// 导航菜单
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

// 国旗映射
const flagMapping: Record<string, string> = {
  美国: usFlag,
  英国: gbFlag,
  澳大利亚: auFlag,
  加拿大: caFlag,
  日本: jpFlag,
  新加坡: sgFlag,
  韩国: krFlag,
  德国: deFlag,
  法国: frFlag,
}

// 获取国家对应的旗帜
function getCountryFlag(countryName: string): string | undefined {
  return flagMapping[countryName] || undefined
}

// 可选国家列表
const countryOptions = [
  { name: '美国' },
  { name: '英国' },
  { name: '澳大利亚' },
  { name: '加拿大' },
  { name: '日本' },
  { name: '新加坡' },
  { name: '韩国' },
  { name: '德国' },
  { name: '法国' },
]

interface Course {
  id?: number
  name: string
  code: string
  credits: number
  score: number
  grade: string
  gpa: number
}

interface Semester {
  id: number
  label: string
  courses: Course[]
  gpa: number
}

type School = {
  id?: number
  country: string
  university: string
  program: string
  requiredGpa: number
  requiredScore: number
}

const currentGpa = ref(0)
const currentAvgScore = ref(0)
const completedCourses = ref(0)
const totalCourses = computed(() => semesterOptions.value.flatMap((semester) => semester.courses).length)
const targetGpa = ref(3.7)
const targetAvgScore = ref(90)
const loading = ref(false)
const loadError = ref('')
const saving = ref(false)

function exportChangqi() {
  const courses = semesterOptions.value.flatMap((semester) =>
    semester.courses.map(({ credits, gpa }) => ({ credits, gpa })),
  )
  if (!courses.length) return
  const file = new Blob([JSON.stringify({ format: 'changqi.courses.v1', courses })], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = 'changqi-courses.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

async function loadGpa(selectId = selectedSemester.value?.id) {
  const data = await getData<{ gpa: number; averageScore: number; courseCount: number; semesters: Semester[] }>('/gpa/')
  currentGpa.value = data.gpa
  currentAvgScore.value = data.averageScore
  completedCourses.value = data.courseCount
  semesterOptions.value = data.semesters
  selectedSemester.value = data.semesters.find((semester) => semester.id === selectId) ?? data.semesters[0] ?? null
}

async function loadSchools() {
  targetSchools.value = await getAll<School>('/preferred-schools/')
}

onMounted(async () => {
  loading.value = true
  try {
    const [profile] = await Promise.all([
      getData<{ targetGpa: number; targetScore: number }>('/auth/me/'),
      loadGpa(),
      loadSchools(),
    ])
    targetGpa.value = profile.targetGpa
    targetAvgScore.value = profile.targetScore
    const saved = await getData<{ gpaSuggestions: { title: string; content: string }[] } | null>('/ai/gpa-suggestions/')
    if (saved) showAdvice(saved.gpaSuggestions)
  } catch (cause) {
    loadError.value = apiMessage(cause, '绩点数据加载失败，请刷新重试。')
    notify('error', loadError.value)
  } finally {
    loading.value = false
  }
})

function notify(severity: 'success' | 'error' | 'warn', detail: string) {
  emitter.emit('show-toast', { severity, summary: detail, life: 3500 })
}

async function saveOperation(operation: () => Promise<void>, successMessage: string) {
  if (saving.value) return
  saving.value = true
  try {
    await operation()
    notify('success', successMessage)
  } catch (cause) {
    notify('error', apiMessage(cause))
  } finally {
    saving.value = false
  }
}

// 目标编辑对话框状态
const showTargetDialog = ref(false)
const editingTarget = ref({
  gpa: 0,
  avgScore: 0,
})

const targetSchools = ref<School[]>([])
const showSchoolDialog = ref(false)
const editingSchool = ref<School>({country: '', university: '', program: '', requiredGpa: 3.5, requiredScore: 85})

// AI分析数据
const isAnalyzing = ref(false)
const isExportingAdvice = ref(false)
const aiAnalysis = ref<{
  currentStatus: string
  matchAnalysis: string
  improvementTips: string[]
} | null>(null)

// 计算当前绩点与目标的差距状态
const getRequirementStatus = computed(() => {
  const gpaDiff = targetGpa.value - currentGpa.value
  const scoreDiff = targetAvgScore.value - currentAvgScore.value

  if (gpaDiff <= 0 && scoreDiff <= 0) {
    return {
      label: '已达标',
      severity: 'success',
    }
  } else if (gpaDiff <= 0.2 && scoreDiff <= 5) {
    return {
      label: '接近达标',
      severity: 'info',
    }
  } else if (gpaDiff <= 0.5 && scoreDiff <= 10) {
    return {
      label: '需努力',
      severity: 'warning',
    }
  } else {
    return {
      label: '差距较大',
      severity: 'danger',
    }
  }
})

// 编辑目标信息
function editTargetInfo() {
  editingTarget.value = {
    gpa: targetGpa.value,
    avgScore: targetAvgScore.value,
  }
  showTargetDialog.value = true
}

// 保存目标信息
function saveTargetInfo() {
  return saveOperation(async () => {
    const data = await patchData<{ targetGpa: number; targetScore: number }>('/auth/me/', {
      targetGpa: editingTarget.value.gpa,
      targetScore: editingTarget.value.avgScore,
    })
    targetGpa.value = data.targetGpa
    targetAvgScore.value = data.targetScore
    showTargetDialog.value = false
  }, '目标信息已更新')
}

function cancelTargetEdit() {
  showTargetDialog.value = false
}

function addTargetSchool() {
  editingSchool.value = { country: '', university: '', program: '', requiredGpa: 3.5, requiredScore: 85 }
  showSchoolDialog.value = true
}

function editTargetSchool(school: School) {
  editingSchool.value = { ...school }
  showSchoolDialog.value = true
}

function deleteTargetSchool(school: School) {
  if (school.id) requestDelete('preferred-schools', school.id, '确定删除这所心仪院校？')
}

function saveTargetSchool() {
  const { id, ...data } = editingSchool.value
  if (!data.country?.trim() || !data.university?.trim()) {
    notify('warn', '请填写国家和大学名称。')
    return
  }
  return saveOperation(async () => {
    if (id) await patchData('/preferred-schools/' + id + '/', data)
    else await postData('/preferred-schools/', data)
    showSchoolDialog.value = false
    await loadSchools()
  }, '院校信息已保存')
}

function cancelSchoolEdit() {
  showSchoolDialog.value = false
}

function showAdvice(suggestions: { title: string; content: string }[]) {
  aiAnalysis.value = {
    currentStatus: '当前 GPA ' + currentGpa.value.toFixed(2) + '，加权平均分 ' + currentAvgScore.value.toFixed(2),
    matchAnalysis: suggestions.map((item) => item.title).join('、'),
    improvementTips: suggestions.map((item) => item.title + '：' + item.content),
  }
}

async function refreshAiAnalysis() {
  if (isAnalyzing.value) return
  isAnalyzing.value = true
  try {
    const response = await postData<{ gpaSuggestions: { title: string; content: string }[] }>('/ai/gpa-suggestions/')
    showAdvice(response.gpaSuggestions)
    notify('success', '分析已更新')
  } catch (cause) {
    notify('error', apiMessage(cause))
  } finally {
    isAnalyzing.value = false
  }
}

async function exportAdvice() {
  if (!aiAnalysis.value || isExportingAdvice.value) return
  isExportingAdvice.value = true
  try {
    const tips = aiAnalysis.value.improvementTips.map((tip, index) => ({
      title: '提升建议 ' + (index + 1),
      content: tip,
    }))
    const filename = await downloadExcel(
      '/export/advice/',
      {
        title: 'AI 绩点分析',
        items: [
          { title: '目前学术水平分析', content: aiAnalysis.value.currentStatus },
          { title: '匹配度与申请策略', content: aiAnalysis.value.matchAnalysis },
          ...tips,
        ],
      },
      'AI绩点分析.xlsx',
    )
    notify('success', '已导出 ' + filename)
  } catch (cause) {
    notify('error', apiMessage(cause, '导出失败，请稍后重试。'))
  } finally {
    isExportingAdvice.value = false
  }
}

const selectedSemester = ref<Semester | null>(null)
const semesterOptions = ref<Semester[]>([])
const showUploadDialog = ref(false)
const uploadedImage = ref<string | null>(null)
const isProcessing = ref(false)
const recognizedCourses = ref<Course[]>([])
const showSemesterForm = ref(false)
const showCourseForm = ref(false)
const semesterDraft = ref<{ id?: number; label: string }>({ label: '' })
const courseDraft = ref<Course>({ name: '', code: '', credits: 1, score: 0, grade: '', gpa: 0 })
type Resource = 'semesters' | 'courses' | 'preferred-schools'
const pendingDelete = ref<{ resource: Resource; id: number; message: string } | null>(null)

function editSemester(semester?: Semester) {
  semesterDraft.value = semester ? { id: semester.id, label: semester.label } : { label: '' }
  showSemesterForm.value = true
}

function saveSemester() {
  const { id, label } = semesterDraft.value
  if (!label.trim()) return notify('warn', '请填写学期名称。')
  return saveOperation(async () => {
    const data = id
      ? await patchData<{ id: number }>('/semesters/' + id + '/', { label })
      : await postData<{ id: number }>('/semesters/', { label })
    showSemesterForm.value = false
    await loadGpa(data.id)
  }, '学期已保存')
}

function editCourse(course?: Course) {
  courseDraft.value = course ? { ...course } : { name: '', code: '', credits: 1, score: 0, grade: '', gpa: 0 }
  showCourseForm.value = true
}

function saveCourse() {
  const semester = selectedSemester.value
  const { id, ...data } = courseDraft.value
  if (!semester || !data.name.trim() || data.credits == null || data.score == null || data.gpa == null) {
    return notify('warn', '请完整填写课程名称、学分、分数和绩点。')
  }
  return saveOperation(async () => {
    const payload = { ...data, semester: semester.id }
    if (id) await patchData('/courses/' + id + '/', payload)
    else await postData('/courses/', payload)
    showCourseForm.value = false
    await loadGpa(semester.id)
  }, '课程已保存')
}

function requestDelete(resource: Resource, id: number, message: string) {
  pendingDelete.value = { resource, id, message }
}

function dismissDelete(visible: boolean) {
  if (!visible && !saving.value) pendingDelete.value = null
}

function confirmDelete() {
  const target = pendingDelete.value
  if (!target) return
  return saveOperation(async () => {
    await api.delete('/' + target.resource + '/' + target.id + '/')
    pendingDelete.value = null
    if (target.resource === 'preferred-schools') await loadSchools()
    else await loadGpa()
  }, '已删除')
}

// 根据分数获取对应的样式类
function getScoreClass(score: number): string {
  if (score >= 90) return 'text-green-600'
  if (score >= 80) return 'text-blue-600'
  if (score >= 70) return 'text-orange-600'
  return 'text-red-600'
}

// 根据绩点获取对应的样式类
function getGpaClass(gpa: number): string {
  if (gpa >= 3.7) return 'text-green-600'
  if (gpa >= 3.0) return 'text-blue-600'
  if (gpa >= 2.0) return 'text-orange-600'
  return 'text-red-600'
}

// 根据学期GPA获取对应的样式类
function getSemesterGpaClass(gpa: number): string {
  if (gpa >= 3.7) return 'text-green-600 font-bold'
  if (gpa >= 3.0) return 'text-blue-600 font-bold'
  if (gpa >= 2.0) return 'text-orange-600 font-bold'
  return 'text-red-600 font-bold'
}

// 计算总学分
function getTotalCredits(courses: Course[]): number {
  return courses.reduce((sum, course) => sum + course.credits, 0)
}

// 计算平均分
function getAvgScore(courses: Course[]): number {
  if (courses.length === 0) return 0

  const totalWeightedScore = courses.reduce((sum, course) => sum + course.score * course.credits, 0)
  const totalCredits = getTotalCredits(courses)

  return totalWeightedScore / totalCredits
}

// 打开上传对话框
function openUploadDialog() {
  showUploadDialog.value = true
  resetUpload()
}

// 处理图片选择
interface FileUploadEvent {
  files: File[]
  originalEvent: Event
}

let imageRequest = 0

async function onImageSelect(event: FileUploadEvent) {
  const file = event.files[0]
  if (!file) return
  resetUpload()
  const request = imageRequest
  uploadedImage.value = URL.createObjectURL(file)
  isProcessing.value = true
  const body = new FormData()
  body.append('file', file)
  try {
    const response = await postData<{ coursesInformation: { name: string; credit: number; score: number; gradePoint: number }[] }>('/ai/transcripts/', body)
    if (request === imageRequest) recognizedCourses.value = response.coursesInformation.map((course) => ({
      name: course.name,
      credits: Number(course.credit.toFixed(2)),
      score: Number(course.score.toFixed(2)),
      gpa: Number(course.gradePoint.toFixed(2)),
      code: '', grade: '',
    }))
  } catch (cause) {
    if (request === imageRequest) notify('error', apiMessage(cause))
  } finally {
    if (request === imageRequest) isProcessing.value = false
  }
}

function resetUpload() {
  imageRequest += 1
  if (uploadedImage.value) URL.revokeObjectURL(uploadedImage.value)
  uploadedImage.value = null
  recognizedCourses.value = []
  isProcessing.value = false
}

function confirmUpload() {
  const semester = selectedSemester.value
  if (!semester || !recognizedCourses.value.length) return
  return saveOperation(async () => {
    await postData('/courses/bulk/', recognizedCourses.value.map((course) => ({ ...course, semester: semester.id })))
    showUploadDialog.value = false
    resetUpload()
    await loadGpa(semester.id)
  }, '已保存识别出的课程')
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

:deep(.p-tabview-nav) {
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 1rem;
}

:deep(.p-tabview-nav-link) {
  padding: 1rem 1.5rem !important;
}

:deep(.p-tabview-selected .p-tabview-nav-link) {
  border-bottom-color: #4f46e5 !important;
}

:deep(.p-progressbar) {
  height: 0.5rem !important;
  background: #f3f4f6;
}

:deep(.p-progressbar-value) {
  background: #4f46e5;
}

:deep(.p-chart) {
  width: 100% !important;
  height: 100% !important;
}
</style>
