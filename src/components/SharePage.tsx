import React, {useEffect, useRef, useState} from 'react'
import {Button, Flex, message, Popconfirm, Popover, QRCode, Table, Tag, Tooltip, Typography} from 'antd'
import {LockOutlined, SafetyOutlined} from '@ant-design/icons'
import {PageVO, ShareInfoVO} from "@/model/response.ts"
import {shareDeleteAPI, shareDownloadAPI, shareListAPI, shareReadAPI} from "@/api/share.ts"

const {Column} = Table

const SHARE_ORIGIN = 'https://share.wwr.icu'

const ShareCard: React.FC<{ share: ShareInfoVO }> = ({share}) => {
    const url = `${SHARE_ORIGIN}/s/${share.key}`
    const [text, setText] = useState<string | null>(null)
    const [expanded, setExpanded] = useState(false)
    useEffect(() => {
        shareReadAPI(share.key).then(({text}) => setText(text)).catch(() => {})
    }, [share.key])
    const longText = text !== null && (text.length > 300 || text.split('\n').length > 6)
    return (
        <Flex vertical align='center' gap='middle' style={{width: 320}}>
            <QRCode value={url} size={160} bordered={false}/>
            <Flex
                align='center'
                gap='small'
                style={{
                    width: '100%',
                    padding: '5px 10px',
                    border: '1px solid #f0f0f0',
                    borderRadius: 6,
                    background: '#fafafa',
                }}
            >
                <Typography.Link
                    href={url}
                    target='_blank'
                    rel='noreferrer'
                    style={{
                        flex: 1,
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                    }}
                >
                    {url}
                </Typography.Link>
                <Typography.Text copyable={{text: url}} style={{flexShrink: 0, fontSize: 12}}>
                    Copy
                </Typography.Text>
            </Flex>
            {text !== null &&
                <div style={{width: '100%'}}>
                    <Flex justify='space-between' align='center' style={{marginBottom: 4}}>
                        <Typography.Text type='secondary' style={{fontSize: 12}}>Text</Typography.Text>
                        <Typography.Text copyable={{text: text}} style={{fontSize: 12}}>
                            Copy
                        </Typography.Text>
                    </Flex>
                    <pre style={{
                        margin: 0,
                        width: '100%',
                        maxHeight: expanded ? 280 : 108,
                        overflowY: expanded ? 'auto' : 'hidden',
                        padding: 8,
                        border: '1px solid #f0f0f0',
                        borderRadius: 6,
                        background: '#fafafa',
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-word',
                        textAlign: 'left',
                        fontSize: 12,
                        lineHeight: 1.5,
                    }}>{text}</pre>
                    {longText &&
                        <Button type='link' size='small' style={{padding: 0}} onClick={() => setExpanded(!expanded)}>
                            {expanded ? 'Show less' : 'Show all'}
                        </Button>
                    }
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

    const updateSharePage = (pageIndex: number = 1, pageSize: number = 10) => {
        const req = ++reqRef.current
        setPageIndex(pageIndex)
        setPageSize(pageSize)
        setLoading(true)
        shareListAPI(pageIndex, pageSize).then((res: PageVO<ShareInfoVO>) => {
            if (req !== reqRef.current) return
            setShareList(res.data)
            setCount(res.count)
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
                    title='Name'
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
                    title='Text'
                    dataIndex='has_text'
                    key='has_text'
                    width={70}
                    render={(_, { has_text }: ShareInfoVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{has_text ? 'Yes' : '—'}</div>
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
                    render={(_, { expire_time }: ShareInfoVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>
                            {expire_time === null ? 'Never' : `${formatTime(expire_time)}${isExpired(expire_time) ? ' (expired)' : ''}`}
                        </div>
                    }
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
                    width={190}
                    align='right'
                    render={(_, share: ShareInfoVO) => (
                        <Flex gap='small' justify='flex-end'>
                            {!share.encrypted && !isExpired(share.expire_time)
                                ? <Popover
                                    trigger='click'
                                    placement='bottom'
                                    title={displayName(share)}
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
                                        updateSharePage(pageIndex, pageSize)
                                    }).catch(() => {})
                                }
                            >
                                <Button variant='solid' size='small' color='danger'>
                                    Delete
                                </Button>
                            </Popconfirm>
                        </Flex>
                    )}
                />
            </Table>
        </div>
    )
}

export default SharePage
