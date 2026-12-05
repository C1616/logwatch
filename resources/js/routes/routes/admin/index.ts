import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
import github from './github'
import gitlab from './gitlab'
import lipila from './lipila'
import ai from './ai'
import plans from './plans'
/**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/admin',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
    const showForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: show.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
        showForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\InstanceAdminController::show
 * @see app/Http/Controllers/InstanceAdminController.php:14
 * @route '/admin'
 */
        showForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: show.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    show.form = showForm
const admin = {
    show: Object.assign(show, show),
github: Object.assign(github, github),
gitlab: Object.assign(gitlab, gitlab),
lipila: Object.assign(lipila, lipila),
ai: Object.assign(ai, ai),
plans: Object.assign(plans, plans),
}

export default admin