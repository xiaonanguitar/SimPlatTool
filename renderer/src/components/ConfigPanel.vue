<template>
  <el-card title="配置面板" style="margin-bottom:12px">
    <div v-if="activeInstance">
      <div>当前实例：{{ activeInstance.pluginName }} - {{ activeInstance.id }}</div>
      <JsonSchemaForm v-if="schema" v-model="configData" :schema="schema" />
      <div style="margin-top:8px; display:flex; gap:8px">
        <el-button type="primary" @click="saveConfig">保存配置项</el-button>
        <el-button type="success" @click="runInstance">运行</el-button>
      </div>
    </div>
    <div v-else>从左侧工具箱添加实例后在此配置</div>
  </el-card>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { useToolStore } from '../stores/toolStore';
import JsonSchemaForm from './JsonSchemaForm';

const store = useToolStore();
const activeInstance = computed(() => store.activeInstance);
const schema = ref(null);
const configData = ref({});
watch(activeInstance, async (ai) => {
  if (!ai) {
    schema.value = null;
    configData.value = {};
    return;
  }
  // load schema async from main process
  const s = await store.getSchema(ai.pluginName);
  schema.value = s;
  configData.value = ai.config || {};
});
const saveConfig = () => { store.updateConfig(activeInstance.value.id, configData.value); };
const runInstance = async () => {
  if (!activeInstance.value) return;
  // save first
  store.updateConfig(activeInstance.value.id, configData.value);
  // validate
  try {
    const errs = await window.electronToolbox.validateConfig(activeInstance.value.pluginName, configData.value);
    if (errs && errs.length) {
      const msg = errs.map(e=>e.message).join('; ');
      ElMessage.error(`配置校验失败: ${msg}`);
      store.addLog({ level:'error', message: `配置校验失败: ${msg}` });
      return;
    }
    ElMessage.info('配置校验通过，开始运行...');
    store.addLog({ level:'info', message: `开始运行 ${activeInstance.value.pluginName}` });
    const res = await window.electronToolbox.executeSimulation(activeInstance.value.pluginName, configData.value);
    if (res && res.success === false) {
      ElMessage.error(`运行失败: ${res.message}`);
      store.addLog({ level:'error', message: `运行失败: ${res.message}` });
    } else {
      ElMessage.success('运行完成');
      store.addLog({ level:'info', message: `运行完成: ${JSON.stringify(res)}` });
    }
  } catch (e) {
    ElMessage.error(`运行异常: ${e.message}`);
    store.addLog({ level:'error', message: `运行异常: ${e.message}` });
  }
};
</script>
