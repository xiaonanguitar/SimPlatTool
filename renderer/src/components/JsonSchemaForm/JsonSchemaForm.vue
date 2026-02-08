<template>
  <el-form :model="formData" :rules="rules" label-width="120px">
    <component
      v-for="(field, idx) in schemaFields"
      :is="fieldComponent(field)"
      :key="field.key || idx"
      :field="field"
      v-model="formData[field.model]"
      :options="field.options || []"
      @update:modelValue="onFieldChange(field.model, $event)"
    />
    <el-form-item>
      <el-button type="primary" @click="submit">提交</el-button>
      <el-button @click="reset">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<script>
import { reactive, computed, toRefs, h, watch } from 'vue';
import { ElInput, ElSelect, ElOption, ElCheckbox, ElForm, ElFormItem, ElButton } from 'element-plus';

// Simple field renderers using render functions to avoid runtime template compilation requirement
const TextField = {
  props: ['field', 'modelValue'],
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () => h(ElFormItem, { label: props.field.title }, {
      default: () => h(ElInput, {
        modelValue: props.modelValue,
        'onUpdate:modelValue': (v) => emit('update:modelValue', v)
      })
    });
  }
};

const NumberField = {
  props: ['field', 'modelValue'],
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () => h(ElFormItem, { label: props.field.title }, {
      default: () => h(ElInput, {
        type: 'number',
        modelValue: props.modelValue,
        'onUpdate:modelValue': (v) => {
          const n = v === '' || v === null || v === undefined ? undefined : Number(v);
          emit('update:modelValue', n);
        }
      })
    });
  }
};

const SelectField = {
  props: ['field', 'modelValue', 'options'],
  emits: ['update:modelValue'],
  setup(props, { emit }) {
    return () => h(ElFormItem, { label: props.field.title }, {
      default: () => h(ElSelect, {
        modelValue: props.modelValue,
        placeholder: '请选择',
        'onUpdate:modelValue': (v) => emit('update:modelValue', v)
      }, {
        default: () => (props.options || []).map(opt => h(ElOption, { key: opt.value, label: opt.label, value: opt.value }))
      })
    });
  }
};

export default {
  name: 'JsonSchemaForm',
  components: { TextField, NumberField, SelectField, ElForm, ElFormItem, ElInput, ElSelect, ElOption, ElCheckbox, ElButton },
  props: {
    schema: { type: Object, required: true },
    modelValue: { type: Object, default: () => ({}) }
  },
  emits: ['update:modelValue', 'submit'],
  setup(props, { emit }) {
    const formData = reactive({ ...props.modelValue });
    // keep formData in sync when parent sets a new modelValue
    watch(() => props.modelValue, (v) => {
      Object.keys(formData).forEach(k => delete formData[k]);
      if (v && typeof v === 'object') Object.assign(formData, v);
    });

    // Convert JSON schema properties to internal field descriptions
    const schemaFields = computed(() => {
      const propsDef = props.schema.properties || {};
      return Object.keys(propsDef).map((key) => {
        const def = propsDef[key];
        const field = {
          model: key,
          title: def.title || key,
          type: def.type || 'string',
          enum: def.enum,
          options: def.enum ? def.enum.map(v => ({ label: v, value: v })) : undefined,
          key
        };
        return field;
      });
    });

    function fieldComponent(field) {
      if (field.enum) return 'SelectField';
      if (field.type === 'number' || field.type === 'integer') return 'NumberField';
      return 'TextField';
    }

    function onFieldChange(key, value) {
      formData[key] = value;
      const out = { ...formData };
      console.log('JsonSchemaForm field change', key, value, out);
      emit('update:modelValue', out);
    }

    function submit() {
      emit('submit', { ...formData });
    }

    function reset() {
      Object.keys(formData).forEach(k => { formData[k] = undefined; });
      emit('update:value', { ...formData });
    }

    const rules = {};

    return { formData, schemaFields, fieldComponent, onFieldChange, submit, reset, rules };
  }
};
</script>

<style scoped>
</style>
