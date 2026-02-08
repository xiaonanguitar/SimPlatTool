<template>
  <div class="app-layout" style="display:flex; height:100vh">
    <aside style="width:260px; border-right:1px solid #eee; padding:12px"><ToolboxPanel /></aside>
    <main style="flex:1; padding:12px; display:flex; flex-direction:column">
      <ConfigPanel />
      <ExecutePanel />
    </main>
  </div>
</template>

<script setup>
import ToolboxPanel from './components/ToolboxPanel.vue';
import ConfigPanel from './components/ConfigPanel.vue';
import ExecutePanel from './components/ExecutePanel.vue';
</script>
