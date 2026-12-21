import {EntityTypeEnum, PostResourceTypeEnum, PostStatusEnum, TagTypeEnum} from "@/model/enum.ts"

export interface TagVO {
    id: number
    name: string
    type: TagTypeEnum
    count: number
}

export interface PostResourceVO {
    id: number
    name: string | null
    key: string
    url: string | null
    type: PostResourceTypeEnum | null
}

export interface PostPreviewVO {
    id: number
    title: string
    cover: PostResourceVO | null
    preview: string
    tag_list: TagVO[]
    category: TagVO | null
    status: PostStatusEnum | null
    create_time: string
    update_time: string
}

export interface PostDetailVO extends PostPreviewVO {
    content: string
}

export interface PageVO<T> {
    page_index: number
    page_size: number
    count: number
    data: T[]
}

export interface FileUploadVO {
    key: string
    put_url: string
}

export interface PostFileUploadVO extends FileUploadVO {
    id: number
    name: string | null
    location: string
}

export interface TrashBinVO {
    id: number
    name: string | null
    info: string | null
    type: EntityTypeEnum
    delete_time: string
}

export interface SessionVO {
    id: string
    ua: string
    last_active: string
}

export interface AccountVO {
    username: string
    totp_enforced: boolean
    sessions: SessionVO[]
}

export interface ShareInfoVO {
    key: string
    filename: string | null
    size: number | null
    has_password: boolean
    encrypted: boolean
    expire_time: string | null
    create_time: string
}

export interface ShareReadVO {
    text: string | null
    url: string | null
}
