import {useEffect, useRef, useState} from 'react'
import {Button, message, Popconfirm, Space, Table, Tag, Tooltip} from 'antd'
import type {TableProps} from 'antd'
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
    const queryRef = useRef({pageIndex: 1, pageSize: 10, category: null as string | null, tagList: [] as string[]})
    const updatePostPage = (
        pageIndex: number = queryRef.current.pageIndex,
        pageSize: number = queryRef.current.pageSize,
        categoryFilter: string | null = queryRef.current.category,
        tagFilter: string[] = queryRef.current.tagList
    ) => {
        queryRef.current = {pageIndex, pageSize, category: categoryFilter, tagList: tagFilter}
        const req = ++reqRef.current
        setLoading(true)
        getAllPost({
            page_index: pageIndex,
            page_size: pageSize,
            status: postStatus,
            category: categoryFilter,
            tag_list: tagFilter
        }).then((res: PageVO<PostPreviewVO>) => {
            if (req !== reqRef.current) return
            if (res.data.length === 0 && pageIndex > 1) {
                updatePostPage(pageIndex - 1, pageSize, categoryFilter, tagFilter)
                return
            }
            setList(res.data)
            setCount(res.count)
            setPageIndex(pageIndex)
            setPageSize(pageSize)
            setCategory(categoryFilter)
            setTagList(tagFilter)
        }).catch(() => {}).finally(() => { if (req === reqRef.current) setLoading(false) })
    }

    const onTableChange: NonNullable<TableProps<PostPreviewVO>['onChange']> = (pagination, filters) => {
        const nextCategory = (filters.category?.[0] as string | undefined) ?? null
        const nextTagList = (filters.tag_list ?? []) as string[]
        const filterChanged = nextCategory !== queryRef.current.category || nextTagList.join() !== queryRef.current.tagList.join()
        updatePostPage(
            filterChanged ? 1 : pagination.current ?? queryRef.current.pageIndex,
            pagination.pageSize ?? queryRef.current.pageSize,
            nextCategory,
            nextTagList
        )
    }

    const paginationProps = {
        showSizeChanger: true,
        showQuickJumper: false,
        pageSize: pageSize,
        current: pageIndex,
        total: count,
    }

    useEffect(() => {
        getAllTag(TagTypeEnum.POST_CAT).then(setCategories).catch(() => {})
        getAllTag(TagTypeEnum.POST_TAG).then(setTags).catch(() => {})
    }, [])

    useEffect(() => {
        document.title = `Admin - ${postStatus === PostStatusEnum.PUBLISHED ? 'Published Posts' : 'Draft Posts'} - wwr.icu`
        updatePostPage(1, pageSize, null, [])
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [postStatus])

    return (
        <div>
            <Table<PostPreviewVO>
                size={'small'}
                scroll={{ x: true }}
                loading={loading}
                dataSource={list}
                rowKey={(postDetailVO: PostPreviewVO) => postDetailVO.id}
                pagination={paginationProps}
                onChange={onTableChange}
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
                    filterMultiple={false}
                    filteredValue={category ? [category] : null}
                    filters={categories.map(({name}: TagVO) => ({text: name.toUpperCase(), value: name}))}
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
                    filterSearch={true}
                    filteredValue={tagList.length ? tagList : null}
                    filters={tags.map(({name}: TagVO) => ({text: name.toUpperCase(), value: name}))}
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
                    width={220}
                    render={(_, postDetailVO: PostPreviewVO) => (
                        <Space size='small'>
                            <Button size='small' onClick={() => navigate(`/edit/${postDetailVO.id}`)}>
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
                                        updatePostPage()
                                    }).catch(() => {})
                                }}
                            >
                                <Button size='small'>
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
                                            updatePostPage()
                                        }).catch(() => {})
                                }>
                                    <Button variant='solid' color='danger' size='small'>Delete</Button>
                                </Popconfirm>
                            }
                        </Space>
                    )}
                />
            </Table>
        </div>
    )
}
