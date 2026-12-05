import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\GitlabWebhookController::__invoke
 * @see app/Http/Controllers/Api/GitlabWebhookController.php:25
 * @route '/api/webhooks/gitlab'
 */
const GitlabWebhookController = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: GitlabWebhookController.url(options),
    method: 'post',
})

GitlabWebhookController.definition = {
    methods: ["post"],
    url: '/api/webhooks/gitlab',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\GitlabWebhookController::__invoke
 * @see app/Http/Controllers/Api/GitlabWebhookController.php:25
 * @route '/api/webhooks/gitlab'
 */
GitlabWebhookController.url = (options?: RouteQueryOptions) => {
    return GitlabWebhookController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GitlabWebhookController::__invoke
 * @see app/Http/Controllers/Api/GitlabWebhookController.php:25
 * @route '/api/webhooks/gitlab'
 */
GitlabWebhookController.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: GitlabWebhookController.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\GitlabWebhookController::__invoke
 * @see app/Http/Controllers/Api/GitlabWebhookController.php:25
 * @route '/api/webhooks/gitlab'
 */
    const GitlabWebhookControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: GitlabWebhookController.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\GitlabWebhookController::__invoke
 * @see app/Http/Controllers/Api/GitlabWebhookController.php:25
 * @route '/api/webhooks/gitlab'
 */
        GitlabWebhookControllerForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: GitlabWebhookController.url(options),
            method: 'post',
        })
    
    GitlabWebhookController.form = GitlabWebhookControllerForm
export default GitlabWebhookController