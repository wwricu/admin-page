import React, {useEffect, useState} from 'react'
import {Button, Flex, message, Popconfirm, Popover, QRCode, Table, Tag, Tooltip, Typography} from 'antd'
import {LockOutlined, SafetyOutlined} from '@ant-design/icons'
import {ShareInfoVO} from "@/model/response.ts"
import {shareDeleteAPI, shareDownloadAPI, shareListAPI, shareReadAPI} from "@/api/share.ts"

const {Column} = Table

const SHARE_ORIGIN = 'https://share.wwr.icu'

const ShareCard: React.FC<{ share: ShareInfoVO }> = ({share}) => {
    const url = `${SHARE_ORIGIN}/s/${share.key}`
    const [content, setContent] = useState<string | null>(null)
    useEffect(() => {
        shareReadAPI(share.key).then(({content}) => setContent(content)).catch(() => {})
    }, [share.key])
    return (
        <Flex vertical align='center' gap='middle' style={{width: 300}}>
            <QRCode value={url} size={160} bordered={false}/>
            <Typography.Text copyable={{text: url}} style={{wordBreak: 'break-all'}}>{url}</Typography.Text>
            {content !== null &&
                <pre style={{
                    margin: 0,
                    width: '100%',
                    maxHeight: 240,
                    overflow: 'auto',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    textAlign: 'left',
                    fontSize: 12,
                }}>{content}</pre>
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

const formatTime = (value: string): string => {
    const date = parseTime(value)
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

const isExpired = (value: string): boolean => parseTime(value) <= new Date()

const displayName = (share: ShareInfoVO): string => share.filename ?? 'Text share'

const SharesPage: React.FC = () => {
    const [messageApi, messageContextHolder] = message.useMessage()
    const [shareList, setShareList] = useState<ShareInfoVO[]>([])
    const [loading, setLoading] = useState(false)

    const getAllShares = () => {
        setLoading(true)
        shareListAPI().then(setShareList).catch(() => {}).finally(() => setLoading(false))
    }

    useEffect(() => {
        getAllShares()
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
            >
                <Column
                    <ShareInfoVO>
                    title='Name'
                    dataIndex='filename'
                    key='filename'
                    render={(_, share: ShareInfoVO) =>
                        <Tooltip title={displayName(share)}>
                            <div style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                                {displayName(share)}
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
                            : <Tag>None</Tag>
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
                            : <Tag>None</Tag>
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
                            {formatTime(expire_time)}{isExpired(expire_time) && ' (expired)'}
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
                            {!share.encrypted && !isExpired(share.expire_time) &&
                                <Popover
                                    trigger='click'
                                    placement='bottom'
                                    title={displayName(share)}
                                    content={<ShareCard share={share}/>}
                                >
                                    <Button size='small'>
                                        Share
                                    </Button>
                                </Popover>
                            }
                            <Popconfirm
                                title={`Delete share "${displayName(share)}"? Its link stops working immediately.`}
                                okButtonProps={{variant: 'solid', color: 'danger'}}
                                onConfirm={() =>
                                    shareDeleteAPI(share.key).then(() => {
                                        messageApi.success(`${displayName(share)} deleted`).then()
                                        getAllShares()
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

export default SharesPage
