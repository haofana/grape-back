'use client';
import { useState, useEffect } from 'react';
import { Button, Card, Row, Col } from 'antd';
import { MenuOutlined, DatabaseOutlined } from '@ant-design/icons';
import { useRouter } from 'next/navigation';

export default function AdminHomePage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const cards = [
    {
      title: '菜单管理',
      desc: '配置前台导航菜单，支持多级菜单、图标、路由配置',
      icon: <MenuOutlined style={{ fontSize: 42, color: '#1677ff' }} />,
      path: '/admin/menu',
      color: '#e8f3ff'
    },
    {
      title: '国际化词条管理',
      desc: '配置前台国际化',
      icon: <MenuOutlined style={{ fontSize: 42, color: '#1677ff' }} />,
      path: '/admin/i18n',
      color: '#e8f3ff'
    },
    {
      title: '数据表管理',
      desc: '快速新建数据库表，自动生成表格列配置，用于多组学数据录入',
      icon: <DatabaseOutlined style={{ fontSize: 42, color: '#00b42a' }} />,
      path: '/admin/table-create',
      color: '#e6ffed'
    }
  ];

  if (!mounted) {
    return <div style={{ padding: 60, textAlign: 'center' }}>加载中...</div>;
  }

  return (
    <div style={{
      minHeight: 'calc(100vh - 80px)',
      background: '#f5f7fa',
      padding: '60px 24px'
    }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h1 style={{ fontSize: 32, fontWeight: 600, margin: 0, color: '#1f2937' }}>后台管理中心</h1>
          <p style={{ color: '#6b7280', marginTop: 8, fontSize: 16 }}>葡萄多组学数据系统 · 管理工作台</p>
        </div>

        <Row gutter={[24, 24]}>
          {cards.map((item, idx) => (
            <Col xs={24} md={12} key={idx}>
              <Card
                hoverable
                styles={{ body: { padding: 32 } }}
                style={{ borderRadius: 16, overflow: 'hidden' }}
              >
                <div style={{
                  width: 80,
                  height: 80,
                  borderRadius: 16,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: item.color,
                  marginBottom: 20
                }}>
                  {item.icon}
                </div>
                <h3 style={{ fontSize: 22, margin: 0, color: '#1f2937' }}>{item.title}</h3>
                <p style={{ color: '#6b7280', minHeight: 44, margin: '12px 0 24px' }}>{item.desc}</p>
                <Button
                  type="primary"
                  size="large"
                  onClick={() => router.push(item.path)}
                >
                  进入管理
                </Button>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  );
}
