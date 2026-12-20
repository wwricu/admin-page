import {useEffect, useRef, useState} from 'react'
import {Button, Flex, message, Popconfirm, Select, Table, Tag, Tooltip} from 'antd'
import {deletePostAPI, getAllPost, updatePostStatusDetailAPI} from '@/api/post'
import {getAllTag} from '@/api/tag'
import {PageVO, PostPreviewVO, TagVO} from '@/model/response'
import {PostStatusEnum, TagTypeEnum} from '@/model/enum'
import {useNavigate} from 'react-router-dom'

const {Column} = Table

export default function AdminPostPage({postStatus}: { postStatus: PostStatusEnum }) {
    const [list, setList] = useState<PostPreviewVO[]>([])
    const [count, setCount] = useState<number>()
    const [loading, setLoading] = useState(false)
    const [pageIndex, setPageIndex] = useState<number>(1)
    const [pageSize, setPageSize] = useState<number>(10)
    const [category, setCategory] = useState<string | null>(null)
    const [tagList, setTagList] = useState<string[]>([])
    const [categories, setCategories] = useState<TagVO[]>([])
    const [tags, setTags] = useState<TagVO[]>([])
    const navigate = useNavigate()

    const reqRef = useRef(0)
    const updatePostPage = (pageIndex: number = 1, pageSize: number = 10) => {
        const req = ++reqRef.current
        setPageIndex(pageIndex)
        setPageSize(pageSize)
        setLoading(true)
        getAllPost({
            page_index: pageIndex,
            page_size: pageSize,
            status: postStatus,
            category: category,
            tag_list: tagList
        }).then((res: PageVO<PostPreviewVO>) => {
            if (req !== reqRef.current) return
            setList(res.data)
            setCount(res.count)
        }).catch(() => {}).finally(() => { if (req === reqRef.current) setLoading(false) })
    }

    const paginationProps = {
        showSizeChanger: true,
        showQuickJumper: false,
        pageSize: pageSize,
        current: pageIndex,
        total: count,
        onChange: updatePostPage,
    }

    useEffect(() => {
        getAllTag(TagTypeEnum.POST_CAT).then(setCategories).catch(() => {})
        getAllTag(TagTypeEnum.POST_TAG).then(setTags).catch(() => {})
    }, [])

    useEffect(() => {
        document.title = `Admin - ${postStatus === PostStatusEnum.PUBLISHED ? 'Published Posts' : 'Draft Posts'} - wwr.icu`
        updatePostPage(1, pageSize)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [postStatus, category, tagList])

    return (
        <div>
            <Flex gap={'small'} wrap={'wrap'} style={{marginBottom: 12}}>
                <Select
                    allowClear
                    placeholder='Category'
                    style={{width: 180}}
                    value={category ?? undefined}
                    onChange={(value?: string) => setCategory(value ?? null)}
                    options={categories.map(({name}: TagVO) => ({value: name, label: name.toUpperCase()}))}
                />
                <Select
                    allowClear
                    mode='multiple'
                    placeholder='Tags'
                    style={{minWidth: 260}}
                    value={tagList}
                    onChange={setTagList}
                    options={tags.map(({name}: TagVO) => ({value: name, label: name.toUpperCase()}))}
                />
            </Flex>
            <Table<PostPreviewVO>
                size={'small'}
                scroll={{ x: true }}
                loading={loading}
                dataSource={list}
                rowKey={(postDetailVO: PostPreviewVO) => postDetailVO.id}
                pagination={paginationProps}
            >
                <Column
                    <PostPreviewVO>
                    title='Title'
                    dataIndex='title'
                    key='title'
                    render={(_, { title }: PostPreviewVO) =>
                        <Tooltip title={title}>
                            <div style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
                                {title}
                            </div>
                        </Tooltip>
                    }
                />
                <Column
                    <PostPreviewVO>
                    title='Created time'
                    dataIndex='create_time'
                    key='create_time'
                    ellipsis={true}
                    width={100}
                    render={(_, {create_time}: PostPreviewVO) =>
                        <div style={{whiteSpace: 'nowrap'}}>{create_time.slice(0, 10)}</div>
                    }
                />
                <Column
                    <PostPreviewVO>
                    title='Category'
                    dataIndex='category'
                    key='category'
                    width={150}
                    render={(_, { category }: PostPreviewVO) =>
                        category ? (
                            <Tag style={{maxWidth: 150, overflow: 'hidden'}} color={'blue'}>
                                {category.name.toUpperCase()}
                            </Tag>
                        ) : <></>
                    }
                />
                <Column
                    <PostPreviewVO>
                    title='Tags'
                    dataIndex='tag_list'
                    key='tag_list'
                    render={(_, {tag_list}: PostPreviewVO) => (
                        <>
                            {tag_list.map((tag: TagVO) => {
                                return (
                                    <Tag style={{overflow: 'hidden'}} color={'blue'} key={tag.id}>
                                        {tag.name.toUpperCase()}
                                    </Tag>
                                )
                            })}
                        </>
                    )}
                />
                <Column
                    <PostPreviewVO>
                    title='Action'
                    key='action'
                    width={180}
                    render={(_, postDetailVO: PostPreviewVO) => (
                        <Flex justify='space-evenly' gap={'small'}>
                            <Button size={'small'} onClick={() => navigate(`/edit/${postDetailVO.id}`)}>
                                Edit
                            </Button>
                            <Popconfirm
                                title={postDetailVO.status === PostStatusEnum.PUBLISHED ? `Revoke "${postDetailVO.title}"` : `Publish "${postDetailVO.title}"`}
                                onConfirm={() => {
                                    updatePostStatusDetailAPI(postDetailVO.id, postDetailVO.status === PostStatusEnum.PUBLISHED ?
                                        PostStatusEnum.DRAFT :
                                        PostStatusEnum.PUBLISHED
                                    ).then(() => {
                                        message.success('success').then()
                                        updatePostPage(pageIndex, pageSize)
                                    }).catch(() => {})
                                }}
                            >
                                <Button size={'small'}>
                                    {postDetailVO.status === PostStatusEnum.PUBLISHED ? 'Revoke' : 'Publish'}
                                </Button>
                            </Popconfirm>
                            {
                                postDetailVO.status === PostStatusEnum.PUBLISHED ? null :
                                <Popconfirm
                                    title={`Move "${postDetailVO.title}" to trash?`}
                                    okButtonProps={{variant: 'solid', color: 'danger'}}
                                    onConfirm={() =>
                                        deletePostAPI(postDetailVO.id).then(() => {
                                            message.success('success').then()
                                            updatePostPage(pageIndex, pageSize)
                                        }).catch(() => {})
                                }>
                                    <Button variant='solid' color='danger' size='small'>Delete</Button>
                                </Popconfirm>
                            }
                        </Flex>
                    )}
                />
            </Table>
        </div>
    )
}
