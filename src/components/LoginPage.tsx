import {loginAPI} from "@/api/common.ts"
import {useLocation, useNavigate} from "react-router-dom"
import {useEffect, useState} from "react"
import {Form, Button, Checkbox, Input, message, Flex, theme, Tooltip} from "antd"
import {LockOutlined, QuestionCircleOutlined, UserOutlined} from "@ant-design/icons"
import {LoginRO} from "@/model/request.ts"
import icon from '/doge.png'

export default function LoginPage() {
    const navigate = useNavigate()
    const location = useLocation()
    const [loginForm] = Form.useForm()
    const [loginPhase, setLoginPhase] = useState<'account' | 'totp'>('account')
    const [submitting, setSubmitting] = useState(false)
    const {token} = theme.useToken()

    useEffect(() => {
        document.title = 'Admin - Login - wwr.icu'
        if (import.meta.env.PROD) {
            fetch('/api/info').then((response) => {
                if (response.ok) {
                    message.success('Logging in...', 1).then(() => navigate('/'))
                }
            }).catch(() => {})
        }
    }, [location.pathname, navigate])

    return (
        <Flex
            vertical
            justify='center'
            align='center'
            style={{
                minHeight: '100dvh',
                boxSizing: 'border-box',
                padding: 24,
                background: `radial-gradient(1100px 520px at 50% -12%, ${token.colorPrimary}14, transparent 62%), linear-gradient(180deg, ${token.colorBgLayout} 0%, ${token.colorBgContainer} 100%)`,
            }}
        >
            <div
                style={{
                    width: 360,
                    maxWidth: '100%',
                    boxSizing: 'border-box',
                    padding: '36px 32px 32px',
                    background: token.colorBgContainer,
                    borderRadius: 12,
                    border: `1px solid ${token.colorBorderSecondary}`,
                    boxShadow: token.boxShadowSecondary,
                    transform: 'translateY(-4vh)',
                }}
            >
                <Form
                    style={{width: '100%'}}
                    form={loginForm}
                    disabled={submitting}
                    onValuesChange={(changedValues, allValues) => {
                        if (changedValues.totp !== undefined && allValues.totp?.length === 6) {
                            loginForm.submit()
                        }
                    }}
                    onFinish={async (record: LoginRO) => {
                        setSubmitting(true)
                        try {
                            const loginStatus = await loginAPI(record)
                            if (loginStatus === 'need_totp') {
                                loginForm.setFieldsValue({totp: ''})
                                setLoginPhase('totp')
                                return
                            }
                            navigate('/')
                        } catch {
                            loginForm.setFieldsValue({totp: ''})
                        } finally {
                            setSubmitting(false)
                        }
                    }}
                >
                    <Flex justify='center' align='center' gap='middle' style={{height: 72, width: '100%', marginBottom: 8}}>
                        <img
                            alt='icon'
                            src={icon}
                            width={44}
                            height={44}
                        />
                        <p style={{fontSize: 36, fontWeight: 500, color: token.colorText}}>wwr.icu</p>
                    </Flex>
                    <div style={loginPhase === 'account' ? {} : {display: 'none'}}>
                        <Form.Item<LoginRO>
                            name="username"
                            rules={[{ required: true, message: 'Please input your username!' }]}
                        >
                            <Input allowClear size='large' prefix={<UserOutlined/>}/>
                        </Form.Item>

                        <Form.Item<LoginRO>
                            name="password"
                            rules={[{ required: true, message: 'Please input your password!' }]}
                            style={{marginBottom: 16}}
                        >
                            <Input.Password size='large' prefix={<LockOutlined/>}/>
                        </Form.Item>
                        <Form.Item<LoginRO> name="trust" valuePropName="checked" style={{marginBottom: 24}}>
                            <Checkbox>
                                <span style={{display: 'inline-flex', alignItems: 'center', gap: 6}}>
                                    Trust this device
                                    <Tooltip title='Stay signed in for 1 year on this browser'>
                                        <QuestionCircleOutlined
                                            onClick={(e) => e.stopPropagation()}
                                            style={{fontSize: 12, color: token.colorTextQuaternary}}
                                        />
                                    </Tooltip>
                                </span>
                            </Checkbox>
                        </Form.Item>
                        <Form.Item style={{marginBottom: 0}}>
                            <Button block size='large' type="primary" htmlType="submit" loading={submitting}>Login</Button>
                        </Form.Item>
                    </div>
                    {/* natural height: the outer Flex centers the card symmetrically, so switching phases does not shift it lower */}
                    <div style={loginPhase === 'totp' ? {} : {display: 'none'}}>
                        <Flex justify='center'>
                            {/* Flex to work around with mobile safari; TODO: Fix OTP width on safari */}
                            <Form.Item<LoginRO> name="totp" style={{marginBottom: 0}}>
                                <Input.OTP size='large'/>
                            </Form.Item>
                        </Flex>
                    </div>
                </Form>
            </div>
        </Flex>
    )
}
