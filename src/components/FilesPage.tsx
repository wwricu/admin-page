import React, {useEffect, useState} from 'react'
import {Button, Flex, message, Modal, Popconfirm, QRCode, Table, Tooltip, Typography} from 'antd'
import {FileInfoVO} from "@/model/response.ts"
import {fileDeleteAPI, fileDownloadAPI, fileListAPI} from "@/api/file.ts"

const {Column} = Table

const ShareCard: React.FC<{ file: FileInfoVO }> = ({file}) => {
    const url = `https://file.wwr.icu/file/${file.key}`
    return (
        <Flex vertical align='center' gap='middle' style={{padding: '16px 0 8px'}}>
            <QRCode value={url} size={200} bordered={false}/>
            <Typography.Text copyable={{text: url}} style={{wordBreak: 'break-all'}}>{url}</Typography.Text>
            <Button type='primary' block onClick={() => fileDownloadAPI(file.key).catch(() => {})}>
                Download
            </Button>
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

const FilesPage: React.FC = () => {
    const [messageApi, messageContextHolder] = message.useMessage()
    const [fileInfoVOList, setFileInfoVOList] = useState<FileInfoVO[]>([])
    const [loading, setLoading] = useState(false)
    const [shareFile, setShareFile] = useState<FileInfoVO | null>(null)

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
                    render={(_, { filename }: FileInfoVO) =>
                        <Tooltip title={filename}>
                            <div style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                                {filename}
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
                        <div style={{whiteSpace: 'nowrap'}}>{formatSize(size)}</div>
                    }
                />
                <Column
                    <FileInfoVO>
                    title='Downloads'
                    dataIndex='downloads'
                    key='downloads'
                    width={110}
                    render={(_, { downloads }: FileInfoVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>
                            {downloads === null ? '∞' : downloads}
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
                            <Button size='small' onClick={() => setShareFile(fileInfoVO)}>
                                Share
                            </Button>
                            <Popconfirm
                                title={`Delete share "${fileInfoVO.filename}"? Its link stops working immediately.`}
                                okButtonProps={{variant: 'solid', color: 'danger'}}
                                onConfirm={() =>
                                    fileDeleteAPI(fileInfoVO.key).then(() => {
                                        messageApi.success(`${fileInfoVO.filename} deleted`).then()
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
            <Modal
                open={shareFile !== null}
                title={shareFile?.filename}
                footer={null}
                width={360}
                centered
                onCancel={() => setShareFile(null)}
            >
                {shareFile && <ShareCard file={shareFile}/>}
            </Modal>
        </div>
    )
}

export default FilesPage
