'use client';
import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Select, Table, Space, message, Card } from 'antd';
import { PlusOutlined, DeleteOutlined, HomeOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';

const { Option } = Select;
const PG_TYPE_LIST = [
  'TEXT',
  'VARCHAR(255)',
  'INT',
  'BIGINT',
  'NUMERIC',
  'BOOLEAN',
  'TIMESTAMPTZ'
];

export default function DbTableCreatePage() {
  const router = useRouter();
  const [form] = Form.useForm();
  const [fieldList, setFieldList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [seq, setSeq] = useState(1);

  useEffect(() => {
    setMounted(true);
  }, []);

  const addField = () => {
    const newItem = {
      key: seq,
      name: '',
      labelZh: '',
      labelEn: '',
      pgType: 'TEXT',
      nullable: false,
      searchable: false,
      width: 150
    };
    setFieldList([...fieldList, newItem]);
    setSeq(prev => prev + 1);
  };

  const removeField = (key) => {
    setFieldList(fieldList.filter(item => item.key !== key));
  };

  const fieldColumns = [
    {
      title: '字段名(小写下划线)',
      dataIndex: 'name',
      render: (val, record) => (
        <Input
          value={val}
          onChange={(e) => {
            const arr = [...fieldList];
            const idx = arr.findIndex(x => x.key === record.key);
            arr[idx].name = e.target.value;
            setFieldList(arr);
          }}
          placeholder="如: fruit_weight"
        />
      )
    },
    {
      title: '中文表头',
      dataIndex: 'labelZh',
      render: (val, record) => (
        <Input
          value={val}
          onChange={(e) => {
            const arr = [...fieldList];
            const idx = arr.findIndex(x => x.key === record.key);
            arr[idx].labelZh = e.target.value;
            setFieldList(arr);
          }}
        />
      )
    },
    {
      title: '英文表头',
      dataIndex: 'labelEn',
      render: (val, record) => (
        <Input
          value={val}
          onChange={(e) => {
            const arr = [...fieldList];
            const idx = arr.findIndex(x => x.key === record.key);
            arr[idx].labelEn = e.target.value;
            setFieldList(arr);
          }}
        />
      )
    },
    {
      title: 'PG类型',
      dataIndex: 'pgType',
      width: 140,
      render: (val, record) => (
        <Select
          value={val}
          style={{ width: '100%' }}
          onChange={(v) => {
            const arr = [...fieldList];
            const idx = arr.findIndex(x => x.key === record.key);
            arr[idx].pgType = v;
            setFieldList(arr);
          }}
        >
          {PG_TYPE_LIST.map(t => (
            <Option key={t} value={t}>{t}</Option>
          ))}
        </Select>
      )
    },
    {
      title: '允许为空',
      dataIndex: 'nullable',
      width: 100,
      render: (val, record) => (
        <Select
          value={val}
          style={{ width: '100%' }}
          onChange={(v) => {
            const arr = [...fieldList];
            const idx = arr.findIndex(x => x.key === record.key);
            arr[idx].nullable = v;
            setFieldList(arr);
          }}
        >
          <Option value={true}>是</Option>
          <Option value={false}>否</Option>
        </Select>
      )
    },
    {
      title: '支持搜索',
      dataIndex: 'searchable',
      width: 100,
      render: (val, record) => (
        <Select
          value={val}
          style={{ width: '100%' }}
          onChange={(v) => {
            const arr = [...fieldList];
            const idx = arr.findIndex(x => x.key === record.key);
            arr[idx].searchable = v;
            setFieldList(arr);
          }}
        >
          <Option value={true}>是</Option>
          <Option value={false}>否</Option>
        </Select>
      )
    },
    {
      title: '列宽度',
      dataIndex: 'width',
      width: 90,
      render: (val, record) => (
        <Input
          value={val}
          onChange={(e) => {
            const arr = [...fieldList];
            const idx = arr.findIndex(x => x.key === record.key);
            arr[idx].width = Number(e.target.value) || 150;
            setFieldList(arr);
          }}
        />
      )
    },
    {
      title: '操作',
      width: 70,
      render: (_, record) => (
        <Button danger icon={<DeleteOutlined />} onClick={() => removeField(record.key)} />
      )
    }
  ];

  const handleSubmit = async (values) => {
    if (fieldList.length === 0) {
      return message.warn('请至少添加一个业务字段（id会自动生成主键）');
    }
    const invalidField = fieldList.find(f => !/^[a-z0-9_]+$/.test(f.name));
    if (invalidField) {
      return message.error(`字段【${invalidField.name}】格式错误，只允许小写字母、数字、下划线`);
    }

    setLoading(true);
    try {
      const res = await fetch('/api/db/create-table', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tableName: values.tableName,
          labelZh: values.labelZh,
          labelEn: values.labelEn,
          columns: fieldList
        })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.msg || '创建失败');

      message.success(`表 ${values.tableName} 创建成功，table_meta 已自动录入！`);
      form.resetFields();
      setFieldList([]);
    } catch (err) {
      message.error('失败：' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return <div style={{ padding: 24 }}>加载中...</div>;
  }

  return (
    <Card
      title="新建数据库表（Neon Postgres）"
      extra={
        <Button icon={<HomeOutlined />} onClick={() => router.push('/admin')}>
          返回管理首页
        </Button>
      }
      styles={{ header: { fontSize: 18, fontWeight: 600 } }}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{}}
      >
        <Form.Item
          name="tableName"
          label="数据库表名（小写下划线）"
          rules={[
            { required: true, message: '请输入表名' },
            { pattern: /^[a-z0-9_]+$/, message: '仅允许小写字母、数字、下划线' }
          ]}
        >
          <Input placeholder="例：fruit_sugar_content" />
        </Form.Item>
        <Form.Item name="labelZh" label="表中文名称" rules={[{ required: true }]}>
          <Input placeholder="例：果实糖含量" />
        </Form.Item>
        <Form.Item name="labelEn" label="表英文名称" rules={[{ required: true }]}>
          <Input placeholder="例：FruitSugarContent" />
        </Form.Item>

        <div style={{ marginBottom: 12 }}>
          <Space>
            <h4 style={{ margin: 0 }}>字段配置（id自动为主键，无需添加）</h4>
            <Button icon={<PlusOutlined />} onClick={addField}>新增字段</Button>
          </Space>
        </div>

        <Table
          columns={fieldColumns}
          dataSource={fieldList}
          pagination={false}
          bordered
          rowKey="key"
          style={{ marginBottom: 20 }}
        />

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading}>
            提交创建数据表
          </Button>
        </Form.Item>
      </Form>
    </Card>
  );
}
