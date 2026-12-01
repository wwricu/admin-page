import React, {useEffect, useState} from 'react'
import {Button, Flex, Input, message, Modal, Popconfirm, Table, Tooltip} from 'antd'
import {FileShareVO} from "@/model/response.ts"
import {fileDeleteAPI, fileListAPI, fileSetPasscodeAPI} from "@/api/file.ts"

const {Column} = Table

const GB = 1024 ** 3

const formatSize = (size: number): string => {
    if (size >= GB) {
        return `${(size / GB).toFixed(2)} GB`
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
    const [passcodeOpen, setPasscodeOpen] = useState(false)
    const [passcode, setPasscode] = useState('')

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
            <Flex style={{padding: 16}} gap='small'>
                <Button onClick={() => {
                    setPasscode('')
                    setPasscodeOpen(true)
                }}>
                    Rotate passcode
                </Button>
            </Flex>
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
                    dataIndex='download_count'
                    key='download_count'
                    width={110}
                    render={(_, { download_count, max_downloads }: FileShareVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>
                            {max_downloads === null ? download_count : `${download_count} / ${max_downloads}`}
                        </div>
                    }
                />
                <Column
                    <FileShareVO>
                    title='Expires'
                    dataIndex='expire_at'
                    key='expire_at'
                    width={150}
                    render={(_, { expire_at }: FileShareVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{formatTime(expire_at)}</div>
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
                    width={100}
                    render={(_, fileShareVO: FileShareVO) => (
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
                    )}
                />
            </Table>
            <Modal
                title='Rotate passcode'
                open={passcodeOpen}
                onCancel={() => setPasscodeOpen(false)}
                onOk={() => {
                    if (passcode.length < 8) {
                        messageApi.error('Passcode must be at least 8 characters').then()
                        return
                    }
                    fileSetPasscodeAPI({passcode}).then(() => {
                        messageApi.success('Passcode rotated').then()
                        setPasscodeOpen(false)
                    }).catch(() => {})
                }}
            >
                <Input.Password
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder='New passcode, at least 8 characters'
                    style={{ marginTop: 12, marginBottom: 12 }}
                />
            </Modal>
        </div>
    )
}

export default FilesPage
