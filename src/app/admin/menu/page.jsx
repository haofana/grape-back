'use client';
import { useState, useEffect, useCallback } from 'react';
import { Table, Button, Modal, Form, Input, Select, Switch, message, Space } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, HomeOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';

// 闲置超时：12小时 = 12*60*60*1000
const IDLE_TIMEOUT = 12 * 60 * 60 * 1000;
let idleTimer = null;

export default function MenuPage() {
  const router = useRouter();
  const [treeData, setTreeData] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  function flattenTreeOptions(tree, prefix = '') {
    return tree.filter(item => !item.parentId).map((item) => { return { label: item.name, value: item.id }; });
  }

  // 闲置检测
  const resetIdleTimer = useCallback(() => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      message.warn("长时间无操作，即将退出登录");
      // 清除cookie跳转登录
      document.cookie = "token=; Path=/; Max-Age=0";
      router.push('/admin/login');
    }, IDLE_TIMEOUT);
  }, [router]);

  useEffect(() => {
    const events = ["mousedown", "mousemove", "keydown", "scroll"];
    events.forEach(evt => window.addEventListener(evt, resetIdleTimer));
    resetIdleTimer();
    return () => {
      clearTimeout(idleTimer);
      events.forEach(evt => window.removeEventListener(evt, resetIdleTimer));
    };
  }, [resetIdleTimer]);

  // 加载菜单
  const loadMenu = async () => {
    const res = await fetch('/api/menu');
    const data = await res.json();
    setTreeData(data);
  }
  useEffect(() => {
    loadMenu()
  }, []);

  const openAdd = () => {
    setEditingItem(null);
    form.resetFields();
    setModalOpen(true);
  }
  const openEdit = (record) => {
    setEditingItem(record);
    form.setFieldsValue(record);
    setModalOpen(true);
  }
  const submitModal = async () => {
    const values = await form.validateFields();
    values.sort = Number(values.sort);
    if (editingItem) {
      await fetch(`/api/menu/${editingItem.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values)
      })
    } else {
      await fetch('/api/menu', {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values)
      })
    }
    message.success("保存成功");
    setModalOpen(false);
    loadMenu();
  }

  const deleteItem = async (id) => {
    await fetch(`/api/menu/${id}`, { method: "DELETE" });
    message.success("已删除");
    loadMenu();
  }

  if (!mounted) {
    return <div style={{ padding: 24 }}>加载中...</div>;
  }

  return (
    <div style={{ padding: 24 }}>
      <Space style={{ marginBottom: 20 }} size="middle">
        <Button type="primary" icon={<PlusOutlined />} onClick={openAdd} size="large">
          新增菜单
        </Button>
        <Button icon={<HomeOutlined />} onClick={() => router.push('/admin')} size="large">
          返回管理首页
        </Button>
      </Space>
      <Table
        dataSource={treeData}
        rowKey="id"
        pagination={false}
        columns={[
          { title: "菜单名称", dataIndex: "name", key: "name" },
          { title: "英文名称", dataIndex: "nameEn", key: "nameEn" },
          { title: "路由path", dataIndex: "path", key: "path" },
          { title: "排序", dataIndex: "sort", key: "sort" },
          { title: "启用", dataIndex: "enabled", key: "enabled", render: v => v ? "是" : "否" },
          {
            title: "操作", render: (_, rec) => (
              <>
                <Button icon={<EditOutlined />} onClick={() => openEdit(rec)}>编辑</Button>
                <Button danger icon={<DeleteOutlined />} onClick={() => deleteItem(rec.id)}>删除</Button>
              </>
            )
          }
        ]}
      />
      <Modal
        open={modalOpen}
        title={editingItem ? "编辑菜单" : "新增菜单"}
        onCancel={() => setModalOpen(false)}
        onOk={submitModal}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="parentId" label="父菜单" help="顶级菜单留空，支持2-3级">
            <Select
              allowClear
              placeholder="选择父菜单"
              options={flattenTreeOptions(treeData)}
            />
          </Form.Item>
          <Form.Item name="name" label="菜单名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="nameEn" label="英文名称">
            <Input />
          </Form.Item>
          <Form.Item name="path" label="路由地址" rules={[{ required: true }]} help="1级菜单前加 /">
            <Input />
          </Form.Item>
          <Form.Item name="table" label="绑定数据表" help="填写数据库表名，以“,”分隔">
            <Input placeholder="数据库表名" />
          </Form.Item>
          <Form.Item name="filterConfig" label="查询条件" help="以“,”分隔">
            <Input placeholder="查询条件" />
          </Form.Item>
          <Form.Item name="sort" label="排序" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="enabled" label="是否启用" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
