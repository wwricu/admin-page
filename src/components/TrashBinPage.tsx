import React, {useEffect, useRef, useState} from 'react'
import {Button, message, Popconfirm, Space, Table, Tooltip} from 'antd'
import {TrashBinVO} from "@/model/response.ts"
import {trashEditAPI, trashGetAllAPI} from "@/api/manage.ts"
import {EntityTypeEnum} from "@/model/enum.ts"

const {Column} = Table

const TrashBinPage: React.FC = () => {
    const [messageApi, messageContextHolder] = message.useMessage()
    const [trashBinVOList, setTrashBinVOList] = useState<TrashBinVO[]>([])
    const [loading, setLoading] = useState(false)
    const reqRef = useRef(0)

    const getAllTrashBinVO = () => {
        const req = ++reqRef.current
        setLoading(true)
        trashGetAllAPI().then((data: TrashBinVO[]) => {
            if (req !== reqRef.current) return
            setTrashBinVOList(data)
        }).catch(() => {}).finally(() => { if (req === reqRef.current) setLoading(false) })
    }

    useEffect(() => {
        getAllTrashBinVO()
    }, [])

    return (
        <>
            {messageContextHolder}
            <Table
                <TrashBinVO>
                size='small'
                scroll={{ x: true }}
                loading={loading}
                dataSource={trashBinVOList}
                rowKey={(trashBinVO: TrashBinVO) => `${trashBinVO.id}:${trashBinVO.type}`}
            >
                <Column
                    <TrashBinVO>
                    title='Name'
                    dataIndex='name'
                    key='name'
                    render={(_, { name }: TrashBinVO) =>
                        <Tooltip title={name}>
                            <div style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                                {name}
                            </div>
                        </Tooltip>
                    }
                />
                <Column
                    <TrashBinVO>
                    title='Type'
                    dataIndex='type'
                    key='type'
                    width={100}
                />
                <Column
                    <TrashBinVO>
                    title='Info'
                    dataIndex='info'
                    key='info'
                    render={(_, { info }: TrashBinVO) =>
                        <Tooltip title={info}>
                            <div style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                                {info}
                            </div>
                        </Tooltip>
                    }
                />
                <Column
                    <TrashBinVO>
                    title='Delete time'
                    dataIndex='delete_time'
                    ellipsis={true}
                    key='delete_time'
                    width={100}
                    render={(_, {delete_time}: TrashBinVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{delete_time.slice(0, 10)}</div>
                    }
                />
                <Column
                    <TrashBinVO>
                    title='Action'
                    key='action'
                    width={160}
                    render={(_, trashBinVO: TrashBinVO) => (
                        <Space size='small'>
                            <Popconfirm
                                title={`Recover ${trashBinVO.type} "${trashBinVO.name}"?`}
                                onConfirm={() => {
                                    trashEditAPI({
                                        id: trashBinVO.id,
                                        type: trashBinVO.type,
                                        delete: false
                                    }).then(() => {
                                        messageApi.success(`${trashBinVO.type} ${trashBinVO.name} recovered`).then()
                                        getAllTrashBinVO()
                                    }).catch(() => {})
                                }}
                            >
                                <Button
                                    size='small'
                                    disabled={trashBinVO.type === EntityTypeEnum.POST_IMAGE}>
                                    Recover
                                </Button>
                            </Popconfirm>
                            <Popconfirm
                                title={`Permanently delete ${trashBinVO.type} "${trashBinVO.name}"? This cannot be recovered.`}
                                okButtonProps={{variant: 'solid', color: 'danger'}}
                                onConfirm={() =>
                                    trashEditAPI({
                                        id: trashBinVO.id,
                                        type: trashBinVO.type,
                                        delete: true
                                    }).then(() => {
                                        messageApi.success(`${trashBinVO.type} ${trashBinVO.name} deleted`).then()
                                        getAllTrashBinVO()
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
        </>
    )
}

export default TrashBinPage
