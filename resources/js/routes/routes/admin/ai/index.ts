import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:142
 * @route '/admin/ai'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

update.definition = {
    methods: ["patch"],
    url: '/admin/ai',
} satisfies RouteDefinition<["patch"]>

/**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:142
 * @route '/admin/ai'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:142
 * @route '/admin/ai'
 */
update.patch = (options?: RouteQueryOptions): RouteDefinition<'patch'> => ({
    url: update.url(options),
    method: 'patch',
})

    /**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:142
 * @route '/admin/ai'
 */
    const updateForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url({
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PATCH',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\InstanceAdminController::update
 * @see app/Http/Controllers/InstanceAdminController.php:142
 * @route '/admin/ai'
 */
        updateForm.patch = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PATCH',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
const ai = {
    update: Object.assign(update, update),
}

export default ai