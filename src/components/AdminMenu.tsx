import React, {ChangeEvent, useRef, useState} from 'react'
import {
    BookOutlined,
    BorderlessTableOutlined, EditOutlined,
    TagsOutlined,
    MenuOutlined,
    DeleteOutlined, PlusOutlined,
    CloudUploadOutlined
} from '@ant-design/icons'
import {App as AntdApp, Button, Divider, Flex, Input, Menu, message, Modal} from 'antd'
import {Link, useLocation, useNavigate} from "react-router-dom"
import {logoutAPI} from "@/api/common.ts"
import {PostDetailVO} from "@/model/response.ts"
import {createPostAPI} from "@/api/post.ts"
import {newTag} from "@/api/tag.ts"
import {TagTypeEnum} from "@/model/enum.ts"
import {clearDrafts, useRefresh} from "@/common.ts"

const AdminMenu: React.FC = () => {
    const navigate = useNavigate()
    const location = useLocation()
    const [creatingName, setCreatingName] = useState<'category' | 'tag' | null>(null)
    const [creating, setCreating] = useState(false)
    const [inputValue, setInputValue] = useState<string>('')
    const createRef = useRef(0)
    const { modal } = AntdApp.useApp()
    const refresh = useRefresh()
    const activeKey = location.pathname.split('/').filter(Boolean)[0] || ''

    return (
        <Flex style={{minHeight: '100dvh', position: 'sticky', top: 0}} vertical justify='space-between'>
            <Menu
                mode="inline"
                selectedKeys={[activeKey]}
                multiple={false}
                items={[
                    {
                        key: 'create',
                        icon: <PlusOutlined/>,
                        label: 'Create',
                        children: [
                            {
                                key: 'New Post',
                                label: 'New Post',
                                onClick: () => modal.confirm({
                                    title: 'Create new post?',
                                    onOk: () => createPostAPI().then((postDetailVO: PostDetailVO) => {
                                        navigate(`/edit/${postDetailVO.id}`)
                                        message.success('New post created').then()
                                    }).catch(() => {})
                                })
                            },
                            {
                                key: 'New Category',
                                label: 'New Category',
                                onClick: () => setCreatingName('category')
                            },
                            {
                                key: 'New Tag',
                                label: 'New Tag',
                                onClick: () => setCreatingName('tag')
                            }
                        ]
                    },
                    {
                        key: 'post',
                        icon: <BookOutlined/>,
                        label: <Link to='/post'>Post</Link>,
                    },
                    {
                        key: 'draft',
                        icon: <EditOutlined/>,
                        label: <Link to='/draft'>Draft</Link>,
                    },
                    {
                        key: 'category',
                        icon: <BorderlessTableOutlined/>,
                        label: <Link to='/category'>Category</Link>,
                    },
                    {
                        key: 'tag',
                        icon: <TagsOutlined/>,
                        label: <Link to='/tag'>Tag</Link>,
                    },
                    {
                        key: 'trash',
                        icon: <DeleteOutlined/>,
                        label: <Link to='/trash'>Trash</Link>,
                    },
                    {
                        key: 'share',
                        icon: <CloudUploadOutlined/>,
                        label: <Link to='/share'>Share</Link>,
                    },

                    {
                        key: 'management',
                        icon: <MenuOutlined/>,
                        label: <Link to='/management'>Management</Link>,
                    }
                ]}
            />
            <Flex vertical justify='flex-end'>
                <Divider/>
                <Button style={{marginLeft: 16, marginRight: 16, marginBottom: 20}} onClick={() => logoutAPI().then(() => { clearDrafts(); navigate('/login') }).catch(() => {})}>Logout</Button>
            </Flex>
            <Modal
                title={creatingName === 'category' ? 'New Category' : 'New Tag'}
                closable={false}
                open={creatingName !== null}
                onCancel={() => { createRef.current++; setCreatingName(null) }}
                confirmLoading={creating}
                onOk={() => {
                    const name = inputValue.trim()
                    if (!name) {
                        message.error('Please enter name', 1).then()
                        return
                    }
                    if (creating) return
                    setCreating(true)
                    const req = ++createRef.current
                    newTag({ name, type: creatingName === 'category' ? TagTypeEnum.POST_CAT : TagTypeEnum.POST_TAG }).then(() => {
                        if (req !== createRef.current) return
                        setInputValue('')
                        message.success('success', 2).then()
                        navigate(`/${creatingName}`)
                        if (creatingName === activeKey) {
                            refresh.triggerRefresh()
                        }
                        setCreatingName(null)
                    }).catch(() => {}).finally(() => setCreating(false))
                }}
            >
                <Input
                    value={inputValue}
                    maxLength={32}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => {setInputValue(e.target.value)}}
                    placeholder={`Input new ${creatingName} name`}
                    style={{ marginTop: 12, marginBottom: 12 }}
                />
            </Modal>
        </Flex>
    )
}

export default AdminMenu
