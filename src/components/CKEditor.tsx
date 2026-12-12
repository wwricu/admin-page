import {FileLoader, FileRepository, UploadAdapter, UploadResponse, Plugin } from "ckeditor5"
import { CKEditor } from '@ckeditor/ckeditor5-react'
import {
    Alignment, Heading,
    Font,
    Bold, Italic, Strikethrough, Subscript, Superscript, Code, CodeBlock,
    BlockQuote, Highlight,

    List, ListProperties,
    Table, TableCaption, TableToolbar, TableLayout, TableColumnResize,
    Image, ImageToolbar, ImageCaption, ImageStyle, ImageResize, LinkImage, ImageInsert,

    Emoji, Mention, Link, AutoLink, SpecialCharactersEssentials, SpecialCharacters,
    FindAndReplace, Fullscreen,

    ClassicEditor, Essentials, GeneralHtmlSupport, Paragraph,
} from 'ckeditor5'

import 'ckeditor5/ckeditor5.css'
import '@/ckeditor.css'

import {PostResourceTypeEnum} from "@/model/enum.ts"
import {uploadFileAPI} from "@/api/common.ts"
import {beforeUpload} from "@/common.ts"


declare module '@ckeditor/ckeditor5-core' {
    interface EditorConfig {
        uploader?: CKEditorUploaderConfig
    }
}

interface CKEditorUploaderConfig {
    postId: number
    fileType: PostResourceTypeEnum
}

type EditorProps = {
    content: string,
    setContent: (content: string) => void,
    postId: number
}

class CKEditorUploader extends Plugin {
    public static override get isOfficialPlugin(): false {
        return false
    }

    public static override get isPremiumPlugin(): false {
        return false
    }

    public init(): void {
        const options = this.editor.config.get( 'uploader' )
        if (!options) {
            return
        }

        this.editor.plugins.get( FileRepository ).createUploadAdapter = loader => {
            return new CKEditorUploadAdaptor( loader, options )
        }
    }
}

class CKEditorUploadAdaptor implements UploadAdapter {
    public loader: FileLoader
    readonly fileType: PostResourceTypeEnum
    readonly postId: number

    constructor(loader: FileLoader, options : CKEditorUploaderConfig) {
        this.fileType = options.fileType
        this.postId = options.postId
        this.loader = loader
    }

    public async upload(): Promise<UploadResponse> {
        const file = await this.loader.file
        if (!file || !beforeUpload(file)) {
            throw new Error('failed')
        }
        const {location, name} = await uploadFileAPI(this.postId, file, this.fileType)
        return {default: location, name}
    }
}

export const PostEditor = ({content, setContent, postId}: EditorProps) => {
    return (
        <CKEditor
            editor={ClassicEditor}
            data={content}
            onChange={(_, editor) => setContent(editor.getData())}
            config={{
                licenseKey: 'GPL',
                plugins: [
                    Alignment, Heading,
                    Font,
                    Bold, Italic, Strikethrough, Subscript, Superscript, Code, CodeBlock,
                    BlockQuote, Highlight,

                    List, ListProperties,
                    Table, TableCaption, TableToolbar, TableLayout, TableColumnResize,
                    Image, ImageToolbar, ImageCaption, ImageStyle, ImageResize, LinkImage, ImageInsert, CKEditorUploader,

                    Emoji, Mention, Link, AutoLink, SpecialCharactersEssentials, SpecialCharacters,
                    FindAndReplace, Fullscreen,

                    Essentials, GeneralHtmlSupport, Paragraph,
                ],
                toolbar: {
                    items: [
                        'undo', 'redo', '|',
                        'alignment', 'heading', '|',
                        'fontFamily', 'fontSize', 'fontColor', 'fontBackgroundColor', '|',
                        'bold', 'italic', 'strikethrough', 'subscript', 'superscript', 'code', 'codeblock',
                        'blockquote', 'highlight', '|',
                        'bulletedList', 'numberedList', 'insertTable', 'insertImage', 'emoji', 'link', 'specialCharacters', '|',
                        'findandreplace', 'fullscreen'
                    ],
                    shouldNotGroupWhenFull: true
                },
                table: {
                    contentToolbar: [
                        'toggleTableCaption', 'tableColumn', 'tableRow', 'mergeTableCells'
                    ]
                },
                image: {
                    toolbar: [
                        'imageStyle:block', 'imageStyle:side', '|',
                        'toggleImageCaption', 'imageTextAlternative', '|',
                        'linkImage'
                    ],
                },
                uploader: {
                    postId: postId,
                    fileType: PostResourceTypeEnum.IMAGE
                }
            }}
        />
    )
}
