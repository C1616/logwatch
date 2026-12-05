import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\CodeScanIngestController::__invoke
 * @see app/Http/Controllers/Api/CodeScanIngestController.php:19
 * @route '/api/code-scans'
 */
const CodeScanIngestController = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: CodeScanIngestController.url(options),
    method: 'post',
})

CodeScanIngestController.definition = {
    methods: ["post"],
    url: '/api/code-scans',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\CodeScanIngestController::__invoke
 * @see app/Http/Controllers/Api/CodeScanIngestController.php:19
 * @route '/api/code-scans'
 */
CodeScanIngestController.url = (options?: RouteQueryOptions) => {
    return CodeScanIngestController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\CodeScanIngestController::__invoke
 * @see app/Http/Controllers/Api/CodeScanIngestController.php:19
 * @route '/api/code-scans'
 */
CodeScanIngestController.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: CodeScanIngestController.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\CodeScanIngestController::__invoke
 * @see app/Http/Controllers/Api/CodeScanIngestController.php:19
 * @route '/api/code-scans'
 */
    const CodeScanIngestControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: CodeScanIngestController.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\CodeScanIngestController::__invoke
 * @see app/Http/Controllers/Api/CodeScanIngestController.php:19
 * @route '/api/code-scans'
 */
        CodeScanIngestControllerForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: CodeScanIngestController.url(options),
            method: 'post',
        })
    
    CodeScanIngestController.form = CodeScanIngestControllerForm
export default CodeScanIngestController