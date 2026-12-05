import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\LipilaWebhookController::__invoke
 * @see app/Http/Controllers/Api/LipilaWebhookController.php:25
 * @route '/api/webhooks/lipila'
 */
const LipilaWebhookController = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: LipilaWebhookController.url(options),
    method: 'post',
})

LipilaWebhookController.definition = {
    methods: ["post"],
    url: '/api/webhooks/lipila',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Api\LipilaWebhookController::__invoke
 * @see app/Http/Controllers/Api/LipilaWebhookController.php:25
 * @route '/api/webhooks/lipila'
 */
LipilaWebhookController.url = (options?: RouteQueryOptions) => {
    return LipilaWebhookController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\LipilaWebhookController::__invoke
 * @see app/Http/Controllers/Api/LipilaWebhookController.php:25
 * @route '/api/webhooks/lipila'
 */
LipilaWebhookController.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: LipilaWebhookController.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\Api\LipilaWebhookController::__invoke
 * @see app/Http/Controllers/Api/LipilaWebhookController.php:25
 * @route '/api/webhooks/lipila'
 */
    const LipilaWebhookControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: LipilaWebhookController.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\Api\LipilaWebhookController::__invoke
 * @see app/Http/Controllers/Api/LipilaWebhookController.php:25
 * @route '/api/webhooks/lipila'
 */
        LipilaWebhookControllerForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: LipilaWebhookController.url(options),
            method: 'post',
        })
    
    LipilaWebhookController.form = LipilaWebhookControllerForm
export default LipilaWebhookController