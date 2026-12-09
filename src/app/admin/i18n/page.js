'use client';
import { useState, useEffect, Suspense } from 'react';
import { Table, Button, Modal, Form, Input, message, Space } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';

function I18nContent() {
  const router = useRouter();
  const [data, setData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form] = Form.useForm();
  const [searchForm] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const loadList = async () => {
    try {
      const res = await fetch('/api/i18n');
      if (!res.ok) throw new Error('接口返回异常');
      const raw = await res.json();
      const rows = Object.entries(raw).map(([k, v]) => ({
        key: k,
        zh: v['zh-cn'],
        en: v.en
      }));
      setData(rows);
      setFilteredData(rows);
    } catch (err) {
      message.error('加载列表失败：' + err.message);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  const handleSearch = () => {
    const { key: searchKey = '', zh: searchZh = '', en: searchEn = '' } = searchForm.getFieldsValue();
    const result = data.filter(item => {
      const matchKey = searchKey ? item.key.includes(searchKey) : true;
      const matchZh = searchZh ? item.zh.includes(searchZh) : true;
      const matchEn = searchEn ? item.en.includes(searchEn) : true;
      return matchKey && matchZh && matchEn;
    });
    setFilteredData(result);
  };

  const openModal = (record) => {
    setEditItem(record || null);
    form.setFieldsValue(record || { key: '', zh: '', en: '' });
    setOpen(true);
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      setLoading(true);
      const res = await fetch('/api/i18n', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'save', ...values })
      });
      if (!res.ok) throw new Error('服务端异常');
      message.success('保存成功');
      setOpen(false);
      loadList();
    } catch (err) {
      message.error('保存失败：' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (rec) => {
    try {
      const res = await fetch('/api/i18n', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', key: rec.key })
      });
      if (!res.ok) throw new Error('删除失败');
      message.success('删除成功');
      loadList();
    } catch (err) {
      message.error(err.message);
    }
  };

  const resetSearch = () => {
    searchForm.resetFields();
    handleSearch();
  };

  const columns = [
    { title: '词条Key', dataIndex: 'key' },
    { title: '中文', dataIndex: 'zh' },
    { title: '英文', dataIndex: 'en' },
    {
      title: '操作',
      render: (_, r) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => openModal(r)}>编辑</Button>
          <Button danger icon={<DeleteOutlined />} onClick={() => handleDelete(r)}>删除</Button>
        </Space>
      )
    }
  ];

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 16, flexWrap: 'wrap' }}>
        <Button onClick={() => router.push('/admin')}>返回后台首页</Button>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>新增词条</Button>
      </Space>

      <Form
        form={searchForm}
        layout="inline"
        style={{ marginBottom: 16 }}
      >
        <Form.Item name="key">
          <Input placeholder="按词条key搜索" style={{ width: 200 }} />
        </Form.Item>
        <Form.Item name="zh">
          <Input placeholder="按中文译文搜索" style={{ width: 200 }} />
        </Form.Item>
        <Form.Item name="en">
          <Input placeholder="按英文译文搜索" style={{ width: 200 }} />
        </Form.Item>
        <Form.Item>
          <Button type="primary" onClick={handleSearch}>查询</Button>
        </Form.Item>
        <Form.Item>
          <Button onClick={resetSearch}>重置</Button>
        </Form.Item>
      </Form>

      <Table columns={columns} dataSource={filteredData} rowKey="key" />

      <Modal
        open={open}
        title={editItem ? '编辑词条' : '新增词条'}
        onCancel={() => setOpen(false)}
        onOk={handleSubmit}
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="key" label="词条key" rules={[{ required: true }]}>
            <Input placeholder="例如：variety、title" disabled={!!editItem} />
          </Form.Item>
          <Form.Item name="zh" label="中文译文" rules={[{ required: true }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="en" label="英文译文" rules={[{ required: true }]}>
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default function I18nAdminPage() {
  return (
    <Suspense fallback={<div style={{ padding: 24 }}>加载中...</div>}>
      <I18nContent />
    </Suspense>
  );
}
