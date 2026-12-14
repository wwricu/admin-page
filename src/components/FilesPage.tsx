import React, {useEffect, useState} from 'react'
import {Button, Flex, message, Popconfirm, Popover, QRCode, Table, Tooltip, Typography} from 'antd'
import {FileInfoVO} from "@/model/response.ts"
import {fileDeleteAPI, fileDownloadAPI, fileListAPI} from "@/api/file.ts"

const {Column} = Table

const ShareCard: React.FC<{ file: FileInfoVO }> = ({file}) => {
    const url = `https://share.wwr.icu/s/${file.key}`
    return (
        <Flex vertical align='center' gap='middle' style={{width: 300}}>
            <QRCode value={url} size={160} bordered={false}/>
            <Typography.Text copyable={{text: url}} style={{wordBreak: 'break-all'}}>{url}</Typography.Text>
            {file.filename !== null &&
                <Button type='primary' block onClick={() => fileDownloadAPI(file.key).catch(() => {})}>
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

const formatTime = (value: string): string => value.slice(0, 16).replace('T', ' ')

const displayName = (fileInfoVO: FileInfoVO): string => fileInfoVO.filename ?? 'Text share'

const FilesPage: React.FC = () => {
    const [messageApi, messageContextHolder] = message.useMessage()
    const [fileInfoVOList, setFileInfoVOList] = useState<FileInfoVO[]>([])
    const [loading, setLoading] = useState(false)

    const getAllFileInfoVO = () => {
        setLoading(true)
        fileListAPI().then((data: FileInfoVO[]) => {
            setFileInfoVOList(data)
        }).catch(() => {}).finally(() => setLoading(false))
    }

    useEffect(() => {
        getAllFileInfoVO()
    }, [])

    return (
        <div>
            {messageContextHolder}
            <Table
                <FileInfoVO>
                size={'small'}
                scroll={{ x: true }}
                loading={loading}
                dataSource={fileInfoVOList}
                rowKey={(fileInfoVO: FileInfoVO) => fileInfoVO.key}
            >
                <Column
                    <FileInfoVO>
                    title='Name'
                    dataIndex='filename'
                    key='filename'
                    render={(_, fileInfoVO: FileInfoVO) =>
                        <Tooltip title={displayName(fileInfoVO)}>
                            <div style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                                {displayName(fileInfoVO)}
                            </div>
                        </Tooltip>
                    }
                />
                <Column
                    <FileInfoVO>
                    title='Size'
                    dataIndex='size'
                    key='size'
                    width={100}
                    render={(_, { size }: FileInfoVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{size === null ? '—' : formatSize(size)}</div>
                    }
                />
                <Column
                    <FileInfoVO>
                    title='Reads'
                    key='reads'
                    width={110}
                    render={(_, { filename, has_text, file_reads, text_reads }: FileInfoVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>
                            {[
                                filename !== null ? `file ${file_reads === null ? '∞' : file_reads}` : null,
                                has_text || (filename === null && text_reads !== null)
                                    ? `text ${text_reads === null ? '∞' : text_reads}`
                                    : null,
                            ].filter(Boolean).join(' / ')}
                        </div>
                    }
                />
                <Column
                    <FileInfoVO>
                    title='Password'
                    dataIndex='has_password'
                    key='has_password'
                    width={95}
                    render={(_, { has_password }: FileInfoVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{has_password ? 'Yes' : '—'}</div>
                    }
                />
                <Column
                    <FileInfoVO>
                    title='Expires'
                    dataIndex='expire_time'
                    key='expire_time'
                    width={150}
                    render={(_, { expire_time }: FileInfoVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{formatTime(expire_time)}</div>
                    }
                />
                <Column
                    <FileInfoVO>
                    title='Created'
                    dataIndex='create_time'
                    key='create_time'
                    width={150}
                    render={(_, { create_time }: FileInfoVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{formatTime(create_time)}</div>
                    }
                />
                <Column
                    <FileInfoVO>
                    title='Action'
                    key='action'
                    width={190}
                    render={(_, fileInfoVO: FileInfoVO) => (
                        <Flex gap='small'>
                            <Popover
                                trigger='click'
                                placement='bottom'
                                title={displayName(fileInfoVO)}
                                content={<ShareCard file={fileInfoVO}/>}
                            >
                                <Button size='small'>
                                    Share
                                </Button>
                            </Popover>
                            <Popconfirm
                                title={`Delete share "${displayName(fileInfoVO)}"? Its link stops working immediately.`}
                                okButtonProps={{variant: 'solid', color: 'danger'}}
                                onConfirm={() =>
                                    fileDeleteAPI(fileInfoVO.key).then(() => {
                                        messageApi.success(`${displayName(fileInfoVO)} deleted`).then()
                                        getAllFileInfoVO()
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

export default FilesPage
