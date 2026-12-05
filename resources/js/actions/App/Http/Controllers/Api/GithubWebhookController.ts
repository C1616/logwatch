import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\GithubWebhookController::__invoke
 * @see app/Http/Controllers/Api/GithubWebhookController.php:26
 * @route '/api/webhooks/github'
 */
const GithubWebhookController = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: GithubWebhookController.url(options),
    method: 'post',
})

GithubWebhookController.definition = {
    methods: ["post"],
    url: '/api/webhooks/github',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\GithubWebhookController::__invoke
 * @see app/Http/Controllers/Api/GithubWebhookController.php:26
 * @route '/api/webhooks/github'
 */
GithubWebhookController.url = (options?: RouteQueryOptions) => {
    return GithubWebhookController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\GithubWebhookController::__invoke
 * @see app/Http/Controllers/Api/GithubWebhookController.php:26
 * @route '/api/webhooks/github'
 */
GithubWebhookController.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: GithubWebhookController.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\GithubWebhookController::__invoke
 * @see app/Http/Controllers/Api/GithubWebhookController.php:26
 * @route '/api/webhooks/github'
 */
    const GithubWebhookControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: GithubWebhookController.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\GithubWebhookController::__invoke
 * @see app/Http/Controllers/Api/GithubWebhookController.php:26
 * @route '/api/webhooks/github'
 */
        GithubWebhookControllerForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: GithubWebhookController.url(options),
            method: 'post',
        })
    
    GithubWebhookController.form = GithubWebhookControllerForm
export default GithubWebhookController