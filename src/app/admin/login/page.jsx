'use client';
import { useState, useEffect } from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const onSubmit = async (values) => {
    setLoading(true);
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values)
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) return message.error(data.msg);
    message.success('登录成功');
    router.push('/admin');
    router.refresh();
  };

  if (!mounted) {
    return <div style={{ display: 'flex', justifyContent: 'center', padding: '100px' }}>加载中...</div>;
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '100px' }}>
      <Card title="管理员登录" style={{ width: 360 }}>
        <Form onFinish={onSubmit} layout="vertical">
          <Form.Item name="username" label="账号" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true }]}>
            <Input.Password />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block>登录</Button>
        </Form>
      </Card>
    </div>
  );
}
