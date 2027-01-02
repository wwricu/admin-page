import React, {useEffect, useRef, useState} from 'react'
import {Button, Flex, message, Popconfirm, Popover, QRCode, Space, Table, Tag, theme, Tooltip, Typography} from 'antd'
import {LockOutlined, SafetyOutlined, CopyOutlined, CheckOutlined} from '@ant-design/icons'
import {PageVO, ShareInfoVO} from "@/model/response.ts"
import {shareDeleteAPI, shareDownloadAPI, shareListAPI, shareReadAPI} from "@/api/share.ts"
import {SHARE_ORIGIN} from "@/common.ts"

const {Column} = Table

const ShareCard: React.FC<{ share: ShareInfoVO }> = ({share}) => {
    const {token} = theme.useToken()
    const url = `${SHARE_ORIGIN}/s/${share.key}`
    const [text, setText] = useState<string | null>(null)
    const [copied, setCopied] = useState<'link' | 'text' | null>(null)
    const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

    useEffect(() => {
        shareReadAPI(share.key).then(({text}) => setText(text)).catch(() => {})
    }, [share.key])

    useEffect(() => () => {
        if (copyTimer.current !== null) clearTimeout(copyTimer.current)
    }, [])

    const copy = async (value: string, field: 'link' | 'text') => {
        try {
            await navigator.clipboard.writeText(value)
        } catch {
            return
        }
        setCopied(field)
        if (copyTimer.current !== null) clearTimeout(copyTimer.current)
        copyTimer.current = setTimeout(() => setCopied(null), 1500)
    }

    const copyButton = (value: string, field: 'link' | 'text') => (
        <Tooltip title={copied === field ? 'Copied' : 'Copy'}>
            <Button
                type='text'
                size='small'
                icon={copied === field ? <CheckOutlined/> : <CopyOutlined/>}
                onClick={() => copy(value, field)}
            />
        </Tooltip>
    )

    return (
        <Flex vertical gap={'small'} style={{width: 280}}>
            <Flex
                justify='center'
                style={{
                    padding: 24,
                    background: '#fff',
                    border: `1px solid ${token.colorBorderSecondary}`,
                    borderRadius: 8,
                }}
            >
                <QRCode type='svg' value={url} size={230} color='#000' bgColor='#fff' bordered={false}/>
            </Flex>
            <Flex
                align='center'
                style={{
                    padding: '2px 2px 2px 10px',
                    borderRadius: 8,
                    background: token.colorFillTertiary,
                }}
            >
                <a
                    href={url}
                    target='_blank'
                    rel='noreferrer'
                    title={url}
                    style={{
                        flex: 1,
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                        fontSize: 12,
                    }}
                >
                    {url}
                </a>
                {copyButton(url, 'link')}
            </Flex>
            {text !== null &&
                <div style={{padding: '6px 4px 6px 10px', borderRadius: 8, background: token.colorFillTertiary}}>
                    <Flex justify='space-between' align='center' style={{marginBottom: 2}}>
                        <Typography.Text type='secondary' style={{fontSize: 12}}>Text</Typography.Text>
                        {copyButton(text, 'text')}
                    </Flex>
                    <Typography.Paragraph
                        style={{
                            margin: 0,
                            paddingRight: 6,
                            fontSize: 12,
                            lineHeight: 1.5,
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-word',
                        }}
                        ellipsis={{rows: 6, expandable: 'collapsible', symbol: (expanded) => expanded ? 'Show less' : 'Show all'}}
                    >
                        {text}
                    </Typography.Paragraph>
                </div>
            }
            {share.filename !== null &&
                <Button type='primary' block onClick={() => shareDownloadAPI(share.key).catch(() => {})}>
                    Download
                </Button>
            }
        </Flex>
    )
}

const formatSize = (size: number): string => {
    if (size >= 1024 ** 3) {
        return `${(size / 1024 ** 3).toFixed(2)} GB`
    }
    if (size >= 1024 * 1024) {
        return `${(size / 1024 / 1024).toFixed(1)} MB`
    }
    if (size >= 1024) {
        return `${(size / 1024).toFixed(1)} KB`
    }
    return `${size} B`
}

const parseTime = (value: string): Date => new Date(value.endsWith('Z') ? value : `${value}Z`)

const pad = (value: number): string => String(value).padStart(2, '0')

const formatTime = (value: string): string => {
    const date = parseTime(value)
    if (Number.isNaN(date.getTime())) {
        return value
    }
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const isExpired = (value: string | null): boolean => value !== null && parseTime(value) <= new Date()

const displayName = (share: ShareInfoVO): string => share.filename ?? 'Text share'

const SharePage: React.FC = () => {
    const [messageApi, messageContextHolder] = message.useMessage()
    const [shareList, setShareList] = useState<ShareInfoVO[]>([])
    const [count, setCount] = useState<number>()
    const [loading, setLoading] = useState(false)
    const [pageIndex, setPageIndex] = useState<number>(1)
    const [pageSize, setPageSize] = useState<number>(10)
    const reqRef = useRef(0)
    const queryRef = useRef({pageIndex: 1, pageSize: 10})

    const updateSharePage = (pageIndex: number = queryRef.current.pageIndex, pageSize: number = queryRef.current.pageSize) => {
        queryRef.current = {pageIndex, pageSize}
        const req = ++reqRef.current
        setLoading(true)
        shareListAPI(pageIndex, pageSize).then((res: PageVO<ShareInfoVO>) => {
            if (req !== reqRef.current) return
            if (res.data.length === 0 && pageIndex > 1) {
                updateSharePage(pageIndex - 1, pageSize)
                return
            }
            setShareList(res.data)
            setCount(res.count)
            setPageIndex(pageIndex)
            setPageSize(pageSize)
        }).catch(() => {}).finally(() => { if (req === reqRef.current) setLoading(false) })
    }

    const paginationProps = {
        showSizeChanger: true,
        showQuickJumper: false,
        pageSize: pageSize,
        current: pageIndex,
        total: count,
        onChange: updateSharePage,
    }

    useEffect(() => {
        updateSharePage(1, pageSize)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <div>
            {messageContextHolder}
            <Table
                <ShareInfoVO>
                size={'small'}
                scroll={{ x: true }}
                loading={loading}
                dataSource={shareList}
                rowKey={(share: ShareInfoVO) => share.key}
                pagination={paginationProps}
            >
                <Column
                    <ShareInfoVO>
                    title='Filename'
                    dataIndex='filename'
                    key='filename'
                    render={(_, { filename }: ShareInfoVO) =>
                        <Tooltip title={filename}>
                            <div style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                                {filename ?? '—'}
                            </div>
                        </Tooltip>
                    }
                />
                <Column
                    <ShareInfoVO>
                    title='Size'
                    dataIndex='size'
                    key='size'
                    width={100}
                    render={(_, { size }: ShareInfoVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{size === null ? '—' : formatSize(size)}</div>
                    }
                />
                <Column
                    <ShareInfoVO>
                    title='Password'
                    dataIndex='has_password'
                    key='has_password'
                    width={120}
                    render={(_, { has_password }: ShareInfoVO) =>
                        has_password
                            ? <Tag color='gold' icon={<LockOutlined/>}>Protected</Tag>
                            : <div style={{whiteSpace: 'nowrap'}}>—</div>
                    }
                />
                <Column
                    <ShareInfoVO>
                    title='Encrypted'
                    dataIndex='encrypted'
                    key='encrypted'
                    width={105}
                    render={(_, { encrypted }: ShareInfoVO) =>
                        encrypted
                            ? <Tag color='blue' icon={<SafetyOutlined/>}>E2EE</Tag>
                            : <div style={{whiteSpace: 'nowrap'}}>—</div>
                    }
                />
                <Column
                    <ShareInfoVO>
                    title='Expires'
                    dataIndex='expire_time'
                    key='expire_time'
                    width={180}
                    render={(_, { expire_time }: ShareInfoVO) => {
                        if (expire_time === null) {
                            return <div style={{whiteSpace: 'nowrap'}}>—</div>
                        }
                        const expired = isExpired(expire_time)
                        return (
                            <Tooltip title={expired ? 'Expired' : undefined}>
                                <Typography.Text
                                    type={expired ? 'secondary' : undefined}
                                    delete={expired}
                                    style={{whiteSpace: 'nowrap'}}
                                >
                                    {formatTime(expire_time)}
                                </Typography.Text>
                            </Tooltip>
                        )
                    }}
                />
                <Column
                    <ShareInfoVO>
                    title='Created'
                    dataIndex='create_time'
                    key='create_time'
                    width={180}
                    render={(_, { create_time }: ShareInfoVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{formatTime(create_time)}</div>
                    }
                />
                <Column
                    <ShareInfoVO>
                    title='Action'
                    key='action'
                    width={150}
                    render={(_, share: ShareInfoVO) => (
                        <Space size='small'>
                            {!share.encrypted && !isExpired(share.expire_time)
                                ? <Popover
                                    trigger='click'
                                    placement='bottom'
                                    content={<ShareCard share={share}/>}
                                >
                                    <Button size='small'>
                                        Share
                                    </Button>
                                </Popover>
                                : <Button size='small' disabled>
                                    Share
                                </Button>
                            }
                            <Popconfirm
                                title={`Delete share "${displayName(share)}"? Its link stops working immediately.`}
                                okButtonProps={{variant: 'solid', color: 'danger'}}
                                onConfirm={() =>
                                    shareDeleteAPI(share.key).then(() => {
                                        messageApi.success(`${displayName(share)} deleted`).then()
                                        updateSharePage()
                                    }).catch(() => {})
                                }
                            >
                                <Button variant='solid' size='small' color='danger'>
                                    Delete
                                </Button>
                            </Popconfirm>
                        </Space>
                    )}
                />
            </Table>
        </div>
    )
}

export default SharePage
