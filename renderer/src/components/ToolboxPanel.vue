<template>
  <div>
    <el-card title="Toolbox" shadow="hover">
      <el-input v-model="search" placeholder="搜索工具" size="small" class="mb-2" />
      <el-row :gutter="12">
        <el-col :span="24" v-for="tool in filtered" :key="tool.name" style="margin-bottom:8px">
          <el-card @click="addInstance(tool)" hoverable>
            <div style="display:flex; align-items:center; justify-content:space-between">
              <div>{{ tool.displayName }}</div>
              <el-button size="mini">添加</el-button>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useToolStore } from '../stores/toolStore';
const store = useToolStore();
const search = ref('');
const tools = ref([]);
onMounted(async () => { tools.value = await window.electronToolbox.getAllTools(); window.electronToolbox.registerCallbacks(); });
const filtered = computed(() => tools.value.filter(t => (t.displayName || '').toLowerCase().includes(search.value.toLowerCase()) || (t.name || '').includes(search.value)));
const addInstance = (tool) => { store.addInstance(tool.name); };
</script>
