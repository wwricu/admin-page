import React, {useEffect, useState} from 'react'
import {Button, Flex, message, Popconfirm, Table, Tooltip} from 'antd'
import {FileShareVO} from "@/model/response.ts"
import {fileDeleteAPI, fileListAPI} from "@/api/file.ts"

const {Column} = Table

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
    const [fileShareVOList, setFileShareVOList] = useState<FileShareVO[]>([])
    const [loading, setLoading] = useState(false)

    const getAllFileShareVO = () => {
        setLoading(true)
        fileListAPI().then((data: FileShareVO[]) => {
            setFileShareVOList(data)
        }).catch(() => {}).finally(() => setLoading(false))
    }

    useEffect(() => {
        getAllFileShareVO()
    }, [])

    return (
        <div>
            {messageContextHolder}
            <Table
                <FileShareVO>
                size={'small'}
                scroll={{ x: true }}
                loading={loading}
                dataSource={fileShareVOList}
                rowKey={(fileShareVO: FileShareVO) => fileShareVO.key}
            >
                <Column
                    <FileShareVO>
                    title='Name'
                    dataIndex='filename'
                    key='filename'
                    render={(_, { filename }: FileShareVO) =>
                        <Tooltip title={filename}>
                            <div style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                                {filename}
                            </div>
                        </Tooltip>
                    }
                />
                <Column
                    <FileShareVO>
                    title='Size'
                    dataIndex='size'
                    key='size'
                    width={100}
                    render={(_, { size }: FileShareVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{formatSize(size)}</div>
                    }
                />
                <Column
                    <FileShareVO>
                    title='Downloads'
                    dataIndex='downloads'
                    key='downloads'
                    width={110}
                    render={(_, { downloads }: FileShareVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>
                            {downloads === null ? '∞' : downloads}
                        </div>
                    }
                />
                <Column
                    <FileShareVO>
                    title='Expires'
                    dataIndex='expire_time'
                    key='expire_time'
                    width={150}
                    render={(_, { expire_time }: FileShareVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{formatTime(expire_time)}</div>
                    }
                />
                <Column
                    <FileShareVO>
                    title='Created'
                    dataIndex='create_time'
                    key='create_time'
                    width={150}
                    render={(_, { create_time }: FileShareVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{formatTime(create_time)}</div>
                    }
                />
                <Column
                    <FileShareVO>
                    title='Action'
                    key='action'
                    width={190}
                    render={(_, fileShareVO: FileShareVO) => (
                        <Flex gap='small'>
                            <Button size='small' href={`/api/file/${fileShareVO.key}`}>
                                Download
                            </Button>
                            <Popconfirm
                                title={`Delete share "${fileShareVO.filename}"? Its link stops working immediately.`}
                                okButtonProps={{variant: 'solid', color: 'danger'}}
                                onConfirm={() =>
                                    fileDeleteAPI(fileShareVO.key).then(() => {
                                        messageApi.success(`${fileShareVO.filename} deleted`).then()
                                        getAllFileShareVO()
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
