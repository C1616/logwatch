import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\FirewallCheckController::__invoke
 * @see app/Http/Controllers/Api/FirewallCheckController.php:19
 * @route '/api/firewall/check'
 */
const FirewallCheckController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: FirewallCheckController.url(options),
    method: 'get',
})

FirewallCheckController.definition = {
    methods: ["get","post","head"],
    url: '/api/firewall/check',
} satisfies RouteDefinition<["get","post","head"]>

/**
* @see \App\Http\Controllers\Api\FirewallCheckController::__invoke
 * @see app/Http/Controllers/Api/FirewallCheckController.php:19
 * @route '/api/firewall/check'
 */
FirewallCheckController.url = (options?: RouteQueryOptions) => {
    return FirewallCheckController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\FirewallCheckController::__invoke
 * @see app/Http/Controllers/Api/FirewallCheckController.php:19
 * @route '/api/firewall/check'
 */
FirewallCheckController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: FirewallCheckController.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\FirewallCheckController::__invoke
 * @see app/Http/Controllers/Api/FirewallCheckController.php:19
 * @route '/api/firewall/check'
 */
FirewallCheckController.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: FirewallCheckController.url(options),
    method: 'post',
})
/**
* @see \App\Http\Controllers\Api\FirewallCheckController::__invoke
 * @see app/Http/Controllers/Api/FirewallCheckController.php:19
 * @route '/api/firewall/check'
 */
FirewallCheckController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: FirewallCheckController.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\Api\FirewallCheckController::__invoke
 * @see app/Http/Controllers/Api/FirewallCheckController.php:19
 * @route '/api/firewall/check'
 */
    const FirewallCheckControllerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: FirewallCheckController.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\Api\FirewallCheckController::__invoke
 * @see app/Http/Controllers/Api/FirewallCheckController.php:19
 * @route '/api/firewall/check'
 */
        FirewallCheckControllerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: FirewallCheckController.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\Api\FirewallCheckController::__invoke
 * @see app/Http/Controllers/Api/FirewallCheckController.php:19
 * @route '/api/firewall/check'
 */
        FirewallCheckControllerForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: FirewallCheckController.url(options),
            method: 'post',
        })
            /**
* @see \App\Http\Controllers\Api\FirewallCheckController::__invoke
 * @see app/Http/Controllers/Api/FirewallCheckController.php:19
 * @route '/api/firewall/check'
 */
        FirewallCheckControllerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: FirewallCheckController.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    FirewallCheckController.form = FirewallCheckControllerForm
export default FirewallCheckController