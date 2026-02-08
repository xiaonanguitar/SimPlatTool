<template>
  <el-card title="执行面板">
    <div style="margin-bottom:8px">
      <el-button type="primary" @click="executeAll">执行队列</el-button>
      <el-button type="danger" @click="kill">终止</el-button>
    </div>
    <el-progress :percentage="progress" />
    <el-card title="日志" style="margin-top:8px">
      <div style="height:200px; overflow:auto; background:#000; color:#0f0; padding:8px">
        <div v-for="(l,i) in logs" :key="i">{{ l }}</div>
      </div>
    </el-card>
  </el-card>
</template>

<script setup>
import { ref } from 'vue';
import { useToolStore } from '../stores/toolStore';
const store = useToolStore();
const progress = ref(0);
const logs = ref([]);
window.electronToolbox.onLogUpdate((log) => { logs.value.push(log); store.addLog(log); });
window.electronToolbox.onProgressUpdate((p) => { progress.value = p; store.setProgress(p); });
const executeAll = async () => { const instances = store.instances; const res = await window.electronToolbox.executePipeline(instances); console.log(res); };
const kill = () => { window.electronToolbox.killProcess(); };
</script>
