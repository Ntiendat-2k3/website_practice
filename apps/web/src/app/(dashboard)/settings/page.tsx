'use client';

import { Card, Space, Typography } from 'antd';
import { PageHeader } from '@starter/ui';
import { ThemeSwitcher } from '../../../components/layout/theme-switcher';
export default function SettingsPage() { return <><PageHeader title="Cài đặt" description="Điều chỉnh giao diện CodeLab theo sở thích của bạn." /><Card style={{ marginTop: 24 }}><Space><ThemeSwitcher /><Typography.Text>Chuyển giữa giao diện sáng và tối</Typography.Text></Space></Card></>; }
